import type { Request, Response } from "express";
import { getEnv } from "../lib/env.js";
import { eq } from "drizzle-orm";
import { checkoutSessions, orderItems, orders } from "../db/schema.js";
import { db } from "../db/index.js";
import { Webhook } from "standardwebhooks";

function headerString(headers: Request["headers"], name: string) {

    const value = headers[name];
    return Array.isArray(value) ? value[0] : value;

}


function checkoutSessionIdFromMetadata(eventData: Record<string, unknown>) {
    const candidates: Array<Record<string, unknown> | undefined> = [];

    candidates.push(eventData.metadata as Record<string, unknown> | undefined);

    const checkout = eventData.checkout;
    if (checkout && typeof checkout === "object") {
        candidates.push(checkout as Record<string, unknown>);
        const checkoutMetadata = (checkout as Record<string, unknown>).metadata;
        if (checkoutMetadata && typeof checkoutMetadata === "object") {
            candidates.push(checkoutMetadata as Record<string, unknown>);
        }
    }

    for (const candidate of candidates) {
        if (!candidate || typeof candidate !== "object") continue;

        const sessionId = (candidate as Record<string, unknown>).checkout_session_id;
        if (typeof sessionId === "string" && sessionId) {
            return sessionId;
        }
    }

    return undefined;
}


async function alreadyPaid(polarOrderId?: string, checkoutId?: string) {

    if (polarOrderId) {
        const [row] = await db
            .select()
            .from(orders)
            .where(eq(orders.polarOrderId, polarOrderId))
            .limit(1);

        if (row?.status === "paid") return true;
    }

    if (checkoutId) {
        const [row] = await db
            .select()
            .from(orders)
            .where(eq(orders.polarCheckoutId, checkoutId))
            .limit(1);
        if (row?.status === "paid") return true;
    }

    return false;

}

async function fulfillCheckoutSession(
    sessionId: string,
    polarOrderId: string | undefined,
    checkoutId: string | undefined
) {

    return await db.transaction(async (tx) => {

        const [session] = await tx
            .select()
            .from(checkoutSessions)
            .where(eq(checkoutSessions.id, sessionId))
            .for("update");

        if (!session) {
            return false;
        }

        const [order] = await tx
            .insert(orders)
            .values({
                userId: session.userId,
                status: "paid",
                totalCents: session.totalCents,
                polarCheckoutId: checkoutId ?? session.polarCheckoutId ?? null,
                ...(polarOrderId ? { polarOrderId } : {}),
            })
            .returning();



        if (session.lines.length) {
            await tx.insert(orderItems).values(
                session.lines.map((line) => ({
                    orderId: order.id,
                    productId: line.productId,
                    quantity: line.quantity,
                    unitPriceCents: line.unitPriceCents,
                })),
            );

        }

        await tx.delete(checkoutSessions).where(eq(checkoutSessions.id, sessionId));

        return true;
    });
}

export async function polarWebhookHandler(req: Request, res: Response) {
    const env = getEnv();

    try {
        if (!env.POLAR_WEBHOOK_SECRET) {
            res.status(503).send("Polar webhooks not configured");
            return;
        }

        const raw = req.body instanceof Buffer ? req.body : Buffer.from(String(req.body));
        const wh = new Webhook(env.POLAR_WEBHOOK_SECRET);

        const id = headerString(req.headers, "webhook-id");
        const ts = headerString(req.headers, "webhook-timestamp");
        const sig = headerString(req.headers, "webhook-signature");

        if (!id || !ts || !sig) {
            res.status(400).json({ error: "Missing webhook headers" });
            return;
        }

        wh.verify(raw, { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": sig });

        const event = JSON.parse(raw.toString("utf8")) as {
            type: string;
            data?: Record<string, unknown>;
        };

        if (event.type === "order.paid" && event.data) {
            const data = event.data;
            const polarOrderId = typeof data.id === "string" ? data.id : undefined;
            const checkoutId = typeof data.checkout_id === "string" ? data.checkout_id : undefined;

            if (await alreadyPaid(polarOrderId, checkoutId)) {
                res.json({ ok: true, duplicate: true });
                return;
            }

            let sessionId = checkoutSessionIdFromMetadata(data);

            if (!sessionId && checkoutId) {
                const [session] = await db
                    .select({ id: checkoutSessions.id })
                    .from(checkoutSessions)
                    .where(eq(checkoutSessions.polarCheckoutId, checkoutId))
                    .limit(1);

                sessionId = session?.id;
            }

            if (sessionId) {
                const ok = await fulfillCheckoutSession(sessionId, polarOrderId, checkoutId);

                if (ok) {
                    res.json({ ok: true });
                    return;
                }

                if (await alreadyPaid(polarOrderId, checkoutId)) {
                    res.json({ ok: true, duplicate: true });
                    return;
                }

                console.error("Polar order.paid: could not fulfill checkout session", {
                    sessionId,
                    checkoutId,
                });

                res.status(500).json({ error: "Checkout fulfillment failed" });
                return;
            }
        }

        res.json({ ok: true });
    } catch (err) {
        console.error("Polar webhook error", err);
        res.status(400).json({ error: "Invalid webhook" });
    }
}
