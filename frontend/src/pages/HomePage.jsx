import { CatalogProductCard } from "../components/CatalogProductCard";
import { HomeHero } from "../components/HomeHero";
import { PageError } from "../components/PageError";
import { useHomeCatalog } from "../hooks/useHomeCatalog";
import { PackageSearchIcon } from "lucide-react";

const GRID = "grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

function categoryButtonClass(active) {
  return `flex w-full items-center justify-between rounded-field px-3 py-2 text-left text-sm transition-colors ${
    active
      ? "bg-primary/10 font-semibold text-primary"
      : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
  }`;
}

function HomePage() {

  const {
    categoryFilter,
    setCategory,
    categories,
    products,
    categoryChipsLoading,
    loadingCategories,
    loadingList,
    error
  } = useHomeCatalog();

  return (
    <div className="space-y-12 md:space-y-16">

      <HomeHero categories={categories} loadingCategories={loadingCategories} />

      <section id="catalog" className="scroll-mt-24">
        <div className="mb-8 flex flex-col gap-1">
          <p className="mono-label text-primary">Browse</p>
          <h2 className="text-2xl font-bold tracking-tight text-base-content md:text-3xl">
            Catalog
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          {/* Category filter: sidebar on desktop, select on mobile/tablet */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <label className="block lg:hidden">
              <span className="sr-only">Category</span>
              <select
                className="select w-full"
                value={categoryFilter}
                onChange={(e) => setCategory(e.target.value)}
                disabled={categoryChipsLoading}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <nav className="hidden lg:block" aria-label="Categories">
              <p className="mono-label mb-3 px-3 text-base-content/45">Categories</p>
              <ul className="space-y-0.5">
                <li>
                  <button
                    type="button"
                    className={categoryButtonClass(!categoryFilter)}
                    onClick={() => setCategory("")}
                    aria-pressed={!categoryFilter}
                  >
                    All
                    {!categoryFilter ? <span className="size-1.5 rounded-full bg-primary" aria-hidden /> : null}
                  </button>
                </li>

                {categoryChipsLoading
                  ? [1, 2, 3, 4].map((i) => (
                    <li key={i} className="px-3 py-2">
                      <div className="skeleton h-4 w-24 rounded" aria-hidden />
                    </li>
                  ))
                  : categories.map((c) => (
                    <li key={c}>
                      <button
                        type="button"
                        className={categoryButtonClass(categoryFilter === c)}
                        onClick={() => setCategory(c)}
                        aria-pressed={categoryFilter === c}
                      >
                        {c}
                        {categoryFilter === c ? <span className="size-1.5 rounded-full bg-primary" aria-hidden /> : null}
                      </button>
                    </li>
                  ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0">
            {loadingList ? (
              <ul className={GRID}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <li key={i}>
                    <div className="skeleton h-96 w-full rounded-box" />
                  </li>
                ))}
              </ul>
            ) : error ? (
              <PageError message="We couldn't load products. Please try again in a moment." />
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-box border border-dashed border-base-300 py-16 text-center text-base-content/60">
                <PackageSearchIcon className="size-8 text-base-content/30" aria-hidden />
                No products in this category yet.
              </div>
            ) : (
              <ul className={GRID}>
                {products.map((p) => (
                  <li key={p.id} className="reveal">
                    <CatalogProductCard product={p} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

    </div>
  )
}

export default HomePage
