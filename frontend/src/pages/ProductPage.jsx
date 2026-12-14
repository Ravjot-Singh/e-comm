import { useProductPage } from "../hooks/useProductPage.js"
import { ProductPageSkeleton } from "../components/LoadingSkeletons"
import { Link } from "react-router"
import { PageError } from "../components/PageError"
import { IK_PRESETS, imageKitOptimizedUrl, imageKitWatermarkedUrl } from "../lib/imageKitUrl.js"
import useCartPage from "../hooks/useCartPage.js"
import { ArrowLeftIcon, CheckIcon, ExternalLinkIcon, ShoppingCartIcon } from "lucide-react";
import { formatPrice } from "../utils/format.js"
import { useCart } from "../store/cart"
import { AddToCartButton } from "../components/AddToCartButton.jsx"

const HIGHLIGHTS = [
    "Secure checkout",
    "Support from your order after payment",
    "Specs listed for this catalog",
];


function ProductPage() {

    const addItem = useCart((s) => s.addItem);
    const { product, isLoading, error } = useProductPage();


    if (isLoading) {
        return <ProductPageSkeleton />
    }

    if (error || !product) {
        return <PageError message="Product not found." action={{ to: "/", label: "Back to shop" }} />;
    }

    const p = product;
    const category = p.category ?? "General";
    const watermarkedFullUrl = p.imageUrl
        ? imageKitWatermarkedUrl(p.imageUrl, IK_PRESETS.productHero)
        : null;

    return (
        <div>

            <nav className="breadcrumbs text-sm text-base-content/55">
                <ul>
                    <li>
                        <Link to="/">Shop</Link>
                    </li>
                    <li>
                        <Link to={`/?category=${encodeURIComponent(category)}`}>{category}</Link>
                    </li>
                    <li className="text-base-content">{p.name}</li>
                </ul>
            </nav>

            <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
                <div className="group overflow-hidden rounded-box border border-base-300 bg-base-100 lg:sticky lg:top-24 lg:self-start">
                    <figure className="aspect-square overflow-hidden bg-base-200">
                        {p.imageUrl ? (
                            <img
                                src={imageKitOptimizedUrl(p.imageUrl, IK_PRESETS.productHero)}
                                alt=""
                                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                                fetchPriority="high"
                                decoding="async"
                            />
                        ) : (
                            <div className="h-full w-full" />
                        )}
                    </figure>

                    {watermarkedFullUrl ? (
                        <div className="flex flex-wrap items-center gap-2 border-t border-base-300 bg-base-200/50 px-3 py-2">
                            <a
                                className="btn btn-ghost btn-xs gap-1"
                                href={watermarkedFullUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <ExternalLinkIcon className="size-3.5" aria-hidden />
                                Open full size
                            </a>
                        </div>
                    ) : null}
                </div>
                <div className="flex flex-col text-left">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">{category}</span>
                        <span className="font-mono text-xs text-base-content/45">{p.slug}</span>
                    </div>

                    <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-base-content md:text-4xl lg:text-5xl">
                        {p.name}
                    </h1>

                    <p className="mt-4 font-mono text-3xl font-bold tabular-nums text-primary md:text-4xl">
                        {formatPrice(p.priceCents, p.currency)}
                    </p>

                    <p className="mt-6 text-base leading-relaxed text-base-content/75 md:text-lg">{p.description}</p>

                    <ul className="mt-8 space-y-2.5 rounded-box border border-base-300 bg-base-200/50 p-5">
                        {HIGHLIGHTS.map((h) => (
                            <li key={h} className="flex items-center gap-2 text-sm text-base-content/80">
                                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                                    <CheckIcon className="size-3" strokeWidth={3} aria-hidden />
                                </span>
                                {h}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <AddToCartButton
                            onAdd={() => addItem(p.id)}
                            label="Add to cart"
                            icon={ShoppingCartIcon}
                            iconClassName="size-5"
                            className="btn-lg min-w-48 gap-2"
                        />

                        <Link to="/" className="btn btn-ghost btn-lg gap-2 border border-base-300 hover:border-primary/40">
                            <ArrowLeftIcon className="size-4" aria-hidden />
                            Continue shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default ProductPage
