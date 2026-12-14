import {
    HeadphonesIcon,
    LockIcon,
    LogInIcon,
    MinusIcon,
    PackageIcon,
    PlusIcon,
    ShoppingCartIcon,
    Trash2Icon,
} from "lucide-react";
import useCartPage from "../hooks/useCartPage";
import EmptyCart from "../components/EmptyCart";
import { CartSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imageKitUrl.js";
import { Link } from "react-router";
import { formatPrice } from "../utils/format";
import { Show, SignInButton } from "@clerk/react";

function CartPage() {

    const {
        checkout,
        checkoutLoading,
        checkoutError,
        items,
        lines,
        productsError,
        productsLoading,
        removeItem,
        setQty,
        subtotal,
    } = useCartPage();

    const unitCount = items.reduce((n, line) => n + line.quantity, 0);

    return (
        <div className="text-left">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
                <div>
                    <p className="mono-label text-primary">Checkout</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-base-content">Cart</h1>
                </div>
                {items.length > 0 ? (
                    <p className="font-mono text-sm text-base-content/55">
                        {unitCount} {unitCount === 1 ? "item" : "items"}
                    </p>
                ) : null}
            </div>

            {items.length === 0 ? (
                <EmptyCart />
            ) : productsLoading ? (
                <CartSkeleton lines={items.length} />
            ) : productsError ? (
                <PageError message="Could not load product details. Refresh the page or try again shortly." />
            ) : (
                <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
                    <ul className="divide-y divide-base-300 overflow-hidden rounded-box border border-base-300 bg-base-100">
                        {lines.map(({ line, product: p }) => (
                            <li key={line.productId} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
                                {p?.imageUrl ? (
                                    <img
                                        src={imageKitOptimizedUrl(p.imageUrl, IK_PRESETS.cartThumb)}
                                        alt=""
                                        className="size-20 shrink-0 rounded-lg border border-base-300 object-cover sm:size-24"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                ) : (
                                    <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border border-base-300 bg-base-200 sm:size-24">
                                        <PackageIcon className="size-7 text-base-content/25" aria-hidden />
                                    </div>
                                )}

                                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="font-semibold leading-snug text-base-content">
                                            {p ? (
                                                <Link to={`/product/${p.slug}`} className="transition-colors hover:text-primary">
                                                    {p.name}
                                                </Link>
                                            ) : (
                                                "Unknown product"
                                            )}
                                        </div>
                                        {p ? (
                                            <p className="mt-0.5 font-mono text-xs text-base-content/55">
                                                {formatPrice(p.priceCents, p.currency)} each
                                            </p>
                                        ) : null}

                                        <div className="mt-3 flex items-center gap-2">
                                            <div className="inline-flex items-center rounded-full border border-base-300 bg-base-100 p-0.5">
                                                <button
                                                    type="button"
                                                    className="btn btn-ghost btn-circle btn-xs size-7"
                                                    onClick={() => setQty(line.productId, line.quantity - 1)}
                                                    aria-label={line.quantity <= 1 ? "Remove from cart" : "Decrease quantity"}
                                                >
                                                    <MinusIcon className="size-3.5" aria-hidden />
                                                </button>
                                                <span
                                                    className="min-w-8 text-center font-mono text-sm font-semibold tabular-nums text-base-content"
                                                    aria-live="polite"
                                                >
                                                    {line.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="btn btn-ghost btn-circle btn-xs size-7"
                                                    onClick={() => setQty(line.productId, Math.min(99, line.quantity + 1))}
                                                    disabled={line.quantity >= 99}
                                                    aria-label="Increase quantity"
                                                >
                                                    <PlusIcon className="size-3.5" aria-hidden />
                                                </button>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(line.productId)}
                                                className="btn btn-ghost btn-sm gap-1.5 px-2 text-base-content/55 hover:bg-error/10 hover:text-error"
                                                aria-label="Remove from cart"
                                                title="Remove from cart"
                                            >
                                                <Trash2Icon className="size-4" aria-hidden />
                                                <span className="hidden text-xs sm:inline">Remove</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="font-mono text-base font-semibold tabular-nums text-base-content sm:text-right">
                                        {p ? formatPrice(p.priceCents * line.quantity, p.currency) : "-"}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <aside className="rounded-box border border-base-300 bg-base-200/60 p-6 lg:sticky lg:top-24">
                        <h2 className="mono-label text-base-content/50">Order summary</h2>

                        <div className="mt-5 flex items-baseline justify-between">
                            <span className="text-sm text-base-content/70">Subtotal</span>
                            <span className="font-mono text-xl font-bold tabular-nums text-base-content">
                                {formatPrice(subtotal, lines[0]?.product?.currency ?? "usd")}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-base-content/50">Taxes &amp; shipping calculated at checkout.</p>

                        <div className="my-5 border-t border-base-300" />

                        <Show when="signed-in">
                            <button
                                type="button"
                                onClick={checkout}
                                disabled={checkoutLoading}
                                aria-busy={checkoutLoading}
                                className="btn btn-primary btn-lg w-full gap-2 text-base"
                            >
                                {checkoutLoading ? (
                                    <span className="loading loading-spinner loading-sm" aria-hidden />
                                ) : (
                                    <ShoppingCartIcon className="size-5" aria-hidden />
                                )}
                                {checkoutLoading ? "Opening checkout…" : "Checkout securely"}
                            </button>
                        </Show>

                        <Show when="signed-out">
                            <SignInButton mode="modal">
                                <button type="button" className="btn btn-outline btn-primary btn-lg w-full gap-2 text-base">
                                    <LogInIcon className="size-5" aria-hidden />
                                    Sign in to checkout
                                </button>
                            </SignInButton>
                        </Show>

                        {checkoutError ? (
                            <div role="alert" className="alert alert-error mt-4 text-sm">
                                {checkoutError}
                            </div>
                        ) : null}

                        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-base-content/50">
                            <LockIcon className="size-3" aria-hidden />
                            Encrypted, secure payment
                        </p>

                        <p className="mt-5 flex items-start gap-2 rounded-field border border-base-300 bg-base-100 p-3 text-xs text-base-content/65">
                            <HeadphonesIcon className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                            <span>
                                After payment, open your order for{" "}
                                <strong className="text-base-content">support chat</strong>. Video invites appear in
                                that thread.
                            </span>
                        </p>
                    </aside>
                </div>
            )}
        </div>
    );
}

export default CartPage
