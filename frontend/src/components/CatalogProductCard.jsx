import { Link } from "react-router";
import { PackageIcon, PlusIcon } from "lucide-react";
import { formatPrice } from "../utils/format.js";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imageKitUrl.js";
import { useCart } from "../store/cart.js";
import { AddToCartButton } from "./AddToCartButton.jsx";

export function CatalogProductCard({ product }) {
  const addItem = useCart((s) => s.addItem);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
      <Link to={`/product/${product.slug}`} className="relative block overflow-hidden">
        <figure className="aspect-4/3 bg-base-200">
          {product.imageUrl ? (
            <img
              src={imageKitOptimizedUrl(product.imageUrl, IK_PRESETS.catalogCard)}
              alt=""
              className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <PackageIcon className="size-10 text-base-content/20" aria-hidden />
            </div>
          )}
        </figure>
        <span className="absolute left-3 top-3 rounded-full border border-base-300/60 bg-base-100/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-base-content/75 backdrop-blur">
          {product.category ?? "General"}
        </span>
      </Link>
      <div className="flex grow flex-col gap-2 p-5 text-left">
        <Link
          to={`/product/${product.slug}`}
          className="line-clamp-2 text-base font-semibold leading-snug text-base-content transition-colors group-hover:text-primary"
        >
          {product.name}
        </Link>
        <p className="line-clamp-3 text-sm leading-relaxed text-base-content/60">
          {product.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-base-300/70 pt-4">
          <span className="font-mono text-lg font-semibold tabular-nums text-base-content">
            {formatPrice(product.priceCents, product.currency)}
          </span>
          <AddToCartButton
            onAdd={() => addItem(product.id)}
            label="Add"
            icon={PlusIcon}
            className="btn-sm min-w-22"
          />
        </div>
      </div>
    </article>
  );
}
