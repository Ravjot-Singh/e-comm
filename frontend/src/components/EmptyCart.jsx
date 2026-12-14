import { ArrowRightIcon, PackageIcon, ShoppingCartIcon } from "lucide-react";
import { Link } from "react-router";

export default function EmptyCart() {
  return (
    <div className="mx-auto max-w-lg rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-12 text-center sm:px-10 sm:py-16">
      <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
        <ShoppingCartIcon className="size-9" aria-hidden />
      </div>
      <h2 className="text-xl font-semibold tracking-tight text-base-content sm:text-2xl">
        Your cart is empty
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-base-content/60">
        When you add products from the catalog, they&apos;ll show up here. Ready when you are.
      </p>
      <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
        <Link to="/#catalog" className="btn btn-primary group gap-2">
          Browse catalog
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
        <Link
          to="/orders"
          className="btn btn-ghost gap-2 border border-base-300 hover:border-primary/40"
        >
          <PackageIcon className="size-4" aria-hidden />
          View orders
        </Link>
      </div>
    </div>
  );
}