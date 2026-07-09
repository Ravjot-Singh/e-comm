import type { Request, Response } from "express";
import { getEnv } from "../lib/env.js";
import {
    validateEvent,
    WebhookVerificationError,
} from "@polar-sh/sdk/webhooks";
import { eq } from "drizzle-orm";
import { checkoutSessions, orderItems, orders } from "../db/schema.js";
import { db } from "../db/index.js";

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
            return res.status(503).send("Polar webhooks not configured");
        }

        const headers: Record<string, string> = {};

        for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === "string") {
                headers[key] = value;
            } else if (Array.isArray(value)) {
                headers[key] = value.join(",");
            }
        }

        const event = validateEvent(
            req.body as Buffer,
            headers,
            env.POLAR_WEBHOOK_SECRET
        );

        if (event.type === "order.paid") {
            const data = event.data;
            const polarOrderId = data.id ?? undefined;
            const checkoutId = data.checkoutId ?? undefined;

            if (await alreadyPaid(polarOrderId, checkoutId)) {
                return res.json({
                    ok: true,
                    duplicate: true,
                });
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
                const ok = await fulfillCheckoutSession(
                    sessionId,
                    polarOrderId,
                    checkoutId
                );

                if (ok) {
                    return res.json({ ok: true });
                }

                if (await alreadyPaid(polarOrderId, checkoutId)) {
                    return res.json({
                        ok: true,
                        duplicate: true,
                    });
                }

                console.error("Checkout fulfillment failed", {
                    sessionId,
                    checkoutId,
                });

                return res.status(500).json({
                    error: "Checkout fulfillment failed",
                });
            }
        }

        return res.json({ ok: true });
    } catch (err) {
        if (err instanceof WebhookVerificationError) {
            console.error("Invalid webhook signature");
            return res.status(403).json({
                error: "Invalid webhook signature",
            });
        }

        console.error(err);

        return res.status(500).json({
            error: err instanceof Error ? err.message : "Internal server error",
        });
    }
}
