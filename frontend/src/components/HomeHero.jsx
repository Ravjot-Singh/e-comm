import { Link } from "react-router";
import { ArrowRightIcon, LayersIcon, SparklesIcon } from "lucide-react";

export function HomeHero({ categories, loadingCategories }) {
  return (
    // Full-bleed: break out of the centered <main> container and its top padding.
    <section className="relative -mt-8 mx-[calc(50%-50vw+var(--sbw,0px)/2)] overflow-hidden border-b border-base-300 md:-mt-10">
      <div className="hero-mesh absolute inset-0" aria-hidden />
      <div className="hero-grid absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-28 lg:py-32">
        <div className="max-w-3xl">
          <p className="mono-label inline-flex items-center gap-2 rounded-full border border-primary/25 bg-base-100/70 px-3 py-1.5 text-primary backdrop-blur">
            <SparklesIcon className="size-3.5" aria-hidden />
            Secure checkout · Priority support on paid orders
          </p>

          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight text-base-content sm:text-5xl lg:text-6xl">
            Hardware &amp; workspace,{" "}
            <span className="bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
              ready to ship
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-base-content/70 md:text-lg">
            Audio, wearables, workspace, and travel—curated for work and home. Secure checkout;
            after payment, use your order page for support chat and video.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#catalog" className="btn btn-primary group gap-2 px-6">
              Shop catalog
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>

            <Link to="/cart" className="btn border-base-300 bg-base-100/70 px-6 backdrop-blur hover:border-primary/40">
              View cart
            </Link>

            <span className="ml-1 inline-flex items-center gap-2 text-sm text-base-content/60">
              <LayersIcon className="size-4 text-primary" aria-hidden />
              {loadingCategories ? (
                <span className="skeleton inline-block h-4 w-6 rounded" aria-hidden />
              ) : (
                <span className="font-mono font-semibold text-base-content">{categories.length}</span>
              )}
              curated categories
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
