import { ChevronRightIcon, PackageIcon } from "lucide-react";
import useOrdersPage from "../hooks/useOrdersPage.js";
import { OrdersListSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import { Link } from "react-router";
import { OrderPreview } from "../components/OrderPreview";
import { StatusBadge } from "../components/StatusBadge";
import { formatPrice , formatOrderWhen } from "../utils/format.js";

const ROW_GRID = "md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_7rem_8rem_1.25rem] md:items-center md:gap-6";

function OrdersPage() {

    const { isLoading, error, orders, staff } = useOrdersPage();

    if (isLoading) {
        return (
            <div className="text-left">
                <div className="skeleton mb-2 h-10 w-64 max-w-full" />
                <div className="skeleton mb-8 h-4 w-96 max-w-full" />
                <OrdersListSkeleton />
            </div>
        );
    }

    if (error) {
        return (
            <PageError message="Could not load orders." action={{ to: "/", label: "Back to shop" }} />
        );
    }

    return (
        <div className="text-left">
            <p className="mono-label text-primary">{staff ? "Store" : "Account"}</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-base-content">
                {staff ? "Orders" : "Your orders"}
            </h1>

            <p className="mb-8 mt-2 text-sm text-base-content/65">
                {staff
                    ? "All store orders. Open one for customer support chat."
                    : "Paid orders include customer support: open an order for chat."}
            </p>

            {orders.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-box border border-dashed border-base-300 py-16 text-center text-base-content/65">
                    <PackageIcon className="size-8 text-base-content/30" aria-hidden />
                    <p>
                        No orders yet.{" "}
                        <Link to="/" className="link link-primary">
                            Browse the shop
                        </Link>
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-box border border-base-300 bg-base-100">
                    {/* Column headers (desktop) */}
                    <div className={`hidden border-b border-base-300 bg-base-200/60 px-5 py-3 ${ROW_GRID}`} aria-hidden>
                        <span className="mono-label text-base-content/45">Order</span>
                        <span className="mono-label text-base-content/45">Date</span>
                        <span className="mono-label text-base-content/45">Items</span>
                        <span className="mono-label text-base-content/45">Status</span>
                        <span className="mono-label text-right text-base-content/45">Total</span>
                        <span />
                    </div>

                    <ul className="divide-y divide-base-300">
                        {orders.map((o) => {
                            const previewItems = o.previewItems ?? [];
                            const totalUnits = previewItems.reduce((sum, row) => sum + row.quantity, 0);
                            const lineCount = previewItems.length;
                            const summary =
                                lineCount === 0
                                    ? "No line items"
                                    : lineCount === 1
                                        ? `${totalUnits} ${totalUnits === 1 ? "item" : "items"}`
                                        : `${lineCount} products · ${totalUnits} items`;
                            return (
                                <li key={o.id} className="reveal">
                                    <Link
                                        to={`/orders/${o.id}`}
                                        className={`group flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-base-200/60 ${ROW_GRID}`}
                                    >
                                        <div className="flex min-w-0 items-center gap-4">
                                            <OrderPreview items={previewItems} />
                                            <span className="font-mono text-sm font-semibold text-base-content transition-colors group-hover:text-primary">
                                                #{o.id.slice(0, 8)}
                                            </span>
                                        </div>

                                        <div className="flex min-w-0 basis-full flex-wrap items-center gap-x-3 gap-y-1 text-sm md:contents">
                                            <span className="text-base-content/65">{formatOrderWhen(o.createdAt)}</span>
                                            <span className="text-base-content/65">{summary}</span>
                                            <span>
                                                <StatusBadge status={o.status} />
                                            </span>
                                        </div>

                                        <p className="ml-auto font-mono text-lg font-bold tabular-nums text-base-content md:ml-0 md:text-right">
                                            {formatPrice(o.totalCents, "usd")}
                                        </p>

                                        <ChevronRightIcon
                                            className="size-5 shrink-0 text-base-content/35 transition group-hover:translate-x-0.5 group-hover:text-primary"
                                            aria-hidden
                                        />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}
export default OrdersPage;
