import { useOrderDetailsPage } from "../hooks/useOrderDetailsPage.js";
import { Link, NavLink, Outlet } from "react-router"
import { OrderDetailSkeleton } from "../components/LoadingSkeletons"
import { PageError } from "../components/PageError"
import { StatusBadge } from "../components/StatusBadge"
import {
    ArrowLeftIcon,
    CheckIcon,
    CreditCardIcon,
    HeadphonesIcon,
    LayoutListIcon,
    LockIcon,
    MessageCircleIcon,
    ReceiptIcon,
    XIcon,
} from "lucide-react";
import { formatOrderWhen, formatPrice } from "../utils/format.js";

const tabClass = ({ isActive }) =>
    `relative -mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 pt-1 text-sm font-medium transition-colors ${
        isActive
            ? "border-primary text-base-content"
            : "border-transparent text-base-content/60 hover:border-base-300 hover:text-base-content"
    }`;

/** Visual-only progress derived from the existing order.status. */
function statusSteps(status) {
    const paid = status === "paid";
    const failed = status === "failed";
    return [
        { label: "Order placed", Icon: ReceiptIcon, state: "done" },
        {
            label: failed ? "Payment failed" : "Payment confirmed",
            Icon: failed ? XIcon : CreditCardIcon,
            state: paid ? "done" : failed ? "error" : "current",
        },
        { label: "Support unlocked", Icon: HeadphonesIcon, state: paid ? "done" : "upcoming" },
    ];
}

const STEP_CIRCLE = {
    done: "border-primary bg-primary text-primary-content",
    current: "border-warning bg-warning/15 text-base-content animate-pulse",
    error: "border-error bg-error text-error-content",
    upcoming: "border-base-300 bg-base-100 text-base-content/35",
};

function StatusStepper({ status }) {
    const steps = statusSteps(status);
    return (
        <ol className="flex items-start">
            {steps.map(({ label, Icon, state }, i) => (
                <li key={label} className="relative flex flex-1 flex-col items-center text-center">
                    {i > 0 ? (
                        <span
                            className={`absolute right-1/2 top-4.5 h-0.5 w-full -translate-y-1/2 ${
                                state === "done" ? "bg-primary" : "bg-base-300"
                            }`}
                            aria-hidden
                        />
                    ) : null}
                    <span
                        className={`relative z-10 flex size-9 items-center justify-center rounded-full border-2 ${STEP_CIRCLE[state]}`}
                    >
                        {state === "done" ? <CheckIcon className="size-4" strokeWidth={3} aria-hidden /> : <Icon className="size-4" aria-hidden />}
                    </span>
                    <span
                        className={`mt-2 text-xs font-medium sm:text-sm ${
                            state === "upcoming" ? "text-base-content/45" : state === "error" ? "text-error" : "text-base-content"
                        }`}
                    >
                        {label}
                    </span>
                </li>
            ))}
        </ol>
    );
}

function OrderDetailsPage() {

    const { id, order, items, paid, isLoading, error } = useOrderDetailsPage();

    if (isLoading) {
        return <OrderDetailSkeleton />;
    }

    if (error || !order) {
        return (
            <PageError message="Order not found." action={{ to: "/orders", label: "Back to orders" }} />
        );
    }

    return (
        <div className="space-y-8 text-left">
            <Link
                to="/orders"
                className="group inline-flex items-center gap-2 text-sm font-medium text-base-content/60 transition-colors hover:text-primary"
            >
                <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden />
                Back to orders
            </Link>

            <div className="overflow-hidden rounded-box border border-base-300 bg-base-100">
                <div className="relative px-5 py-6 sm:px-8 sm:py-8">
                    <div className="hero-mesh absolute inset-0 opacity-60" aria-hidden />
                    <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <p className="mono-label text-primary">Order details</p>

                            <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
                                #{order.id.slice(0, 8)}
                            </h1>
                            <p className="mt-2 text-sm text-base-content/70">
                                {formatOrderWhen(order.createdAt, { dateStyle: "full" })}
                            </p>
                            <p className="mt-2 break-all font-mono text-xs text-base-content/45">{order.id}</p>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-base-300/80 pt-4 lg:items-end lg:border-t-0 lg:pt-0 lg:text-right">
                            <StatusBadge status={order.status} size="lg" />

                            <div>
                                <p className="mono-label text-base-content/50">Order total</p>
                                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-base-content sm:text-3xl">
                                    {formatPrice(order.totalCents, "usd")}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-base-300 px-5 py-6 sm:px-8">
                    <StatusStepper status={order.status} />
                </div>

                <div className="border-t border-base-300 bg-base-200/50 px-5 py-4 sm:px-8">
                    <p className="max-w-3xl text-sm leading-relaxed text-base-content/75">
                        Need help with shipping or returns? Open the{" "}
                        <strong className="text-base-content">Support chat</strong> tab after payment. Video
                        call links are shared in that thread; everyone joins with the same link.
                    </p>
                </div>
            </div>

            <div>
                <div className="flex items-center gap-2">
                    <HeadphonesIcon className="size-4 text-primary" aria-hidden />
                    <h2 className="mono-label text-base-content/60">Customer support</h2>
                </div>

                <nav className="mt-3 flex gap-6 border-b border-base-300" aria-label="Order sections">
                    <NavLink to={`/orders/${id}`} end className={tabClass}>
                        <LayoutListIcon className="size-4 shrink-0" aria-hidden />
                        Summary
                    </NavLink>

                    {paid ? (
                        <NavLink to={`/orders/${id}/chat`} className={tabClass}>
                            <MessageCircleIcon className="size-4 shrink-0" aria-hidden />
                            Support chat
                        </NavLink>
                    ) : (
                        <span
                            className="-mb-px inline-flex cursor-not-allowed items-center gap-2 border-b-2 border-transparent px-1 pb-3 pt-1 text-sm font-medium text-base-content/35"
                            aria-disabled="true"
                        >
                            <LockIcon className="size-4 shrink-0" aria-hidden />
                            Support chat
                        </span>
                    )}
                </nav>

                {!paid ? (
                    <div role="alert" className="alert mt-4 border-warning/40 bg-warning/10 text-sm text-base-content">
                        <LockIcon className="size-4 shrink-0 text-warning" aria-hidden />
                        <span>
                            Support unlocks when this order is marked{" "}
                            <strong className="text-base-content">paid</strong> (once payment is confirmed).
                        </span>
                    </div>
                ) : null}

                <div className="mt-5">
                    <Outlet context={{ order, items, paid }} />
                </div>
            </div>
        </div>
    );
}

    export default OrderDetailsPage
