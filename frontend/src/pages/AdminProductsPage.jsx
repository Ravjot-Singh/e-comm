import useAdminProductsPage from "../hooks/useAdminProductsPage.js";
import { AdminProductsTableSkeleton } from "../components/LoadingSkeletons";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imageKitUrl.js";
import { PackageIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { formatPrice } from "../utils/format.js";
import { AdminProductForm } from "../components/AdminProductForm";
import { Navigate } from "react-router";


function AdminProductsPage() {

    const {
        getToken,
        meData,
        modalOpen,
        setModalOpen,
        editing,
        setEditing,
        products,
        isLoading,
        saveMutation,
        deleteMutation,
    } = useAdminProductsPage();

    if (meData && meData.user?.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    function handleDeleteProduct(product) {
        if (!window.confirm(`Delete "${product.name}" permanently?`)) return;

        deleteMutation.mutate(product.id);
    }

    const activeCount = products.filter((p) => p.active).length;
    const stats = [
      { label: "Total products", value: products.length, tone: "text-base-content" },
      { label: "Active", value: activeCount, tone: "text-primary" },
      { label: "Inactive", value: products.length - activeCount, tone: "text-base-content/60" },
    ];

return (
    <div className="text-left">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label text-secondary">Admin</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-base-content">Products</h1>
          <p className="mt-1 text-sm text-base-content/60">Manage catalog (admin only).</p>
        </div>
        <button
          type="button"
          className="btn btn-primary gap-2"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <PlusIcon className="size-4" aria-hidden />
          Add product
        </button>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-box border border-base-300 bg-base-100 px-4 py-4 sm:px-5">
            <p className="mono-label text-base-content/45">{s.label}</p>
            {isLoading ? (
              <div className="skeleton mt-2 h-8 w-12" />
            ) : (
              <p className={`mt-1 font-mono text-2xl font-bold tabular-nums sm:text-3xl ${s.tone}`}>{s.value}</p>
            )}
          </div>
        ))}
      </div>

      {isLoading ? (
        <AdminProductsTableSkeleton />
      ) : (
        <div className="max-h-[70vh] overflow-auto rounded-box border border-base-300 bg-base-100">
          <table className="table table-pin-rows">
            <thead>
              <tr className="border-base-300 bg-base-200/90 backdrop-blur">
                <th className="mono-label w-24 text-base-content/50">Preview</th>
                <th className="mono-label text-base-content/50">Name</th>
                <th className="mono-label text-base-content/50">Category</th>
                <th className="mono-label text-base-content/50">Slug</th>
                <th className="mono-label text-base-content/50">Price</th>
                <th className="mono-label text-base-content/50">Status</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-base-300 transition-colors hover:bg-base-200/50">
                  <td className="align-middle">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-base-300 bg-base-200">
                      {p.imageUrl ? (
                        <img
                          src={imageKitOptimizedUrl(p.imageUrl, IK_PRESETS.adminThumb)}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <PackageIcon className="size-6 text-base-content/30" aria-hidden />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="font-semibold text-base-content">{p.name}</td>
                  <td>
                    <span className="rounded-full border border-base-300 px-2.5 py-0.5 text-xs text-base-content/75">
                      {p.category ?? "-"}
                    </span>
                  </td>
                  <td className="font-mono text-xs text-base-content/55">{p.slug}</td>
                  <td className="font-mono text-sm font-semibold tabular-nums">{formatPrice(p.priceCents, p.currency)}</td>
                  <td>
                    {p.active ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
                        <span className="size-1.5 rounded-full bg-success" aria-hidden />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-base-300 px-2.5 py-0.5 text-xs font-semibold text-base-content/55">
                        <span className="size-1.5 rounded-full bg-base-content/30" aria-hidden />
                        Hidden
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-square btn-sm text-base-content/60 hover:text-primary"
                        aria-label={`Edit ${p.name}`}
                        title="Edit"
                        onClick={() => {
                          setEditing(p);
                          setModalOpen(true);
                        }}
                      >
                        <PencilIcon className="size-4" aria-hidden />
                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost btn-square btn-sm text-base-content/60 hover:bg-error/10 hover:text-error"
                        aria-label={`Delete ${p.name}`}
                        title="Delete"
                        disabled={deleteMutation.isPending && deleteMutation.variables === p.id}
                        onClick={() => handleDeleteProduct(p)}
                      >
                        {deleteMutation.isPending && deleteMutation.variables === p.id ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <Trash2Icon className="size-4" aria-hidden />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dialog className={`modal ${modalOpen ? "modal-open" : ""}`}>
        <div className="modal-box max-w-xl border border-base-300 p-0">
          <div className="border-b border-base-300 px-6 py-4">
            <p className="mono-label text-primary">{editing ? "Edit" : "Create"}</p>
            <h3 className="mt-0.5 text-lg font-bold">{editing ? "Edit product" : "New product"}</h3>
          </div>

          <div className="px-6 pb-6">
            <AdminProductForm
              key={editing?.id ?? "new"}
              initial={editing}
              saving={saveMutation.isPending}
              error={saveMutation.isError}
              getToken={getToken}
              onCancel={() => {
                setModalOpen(false);
                setEditing(null);
              }}
              onSubmit={(body) => saveMutation.mutate({ body, id: editing?.id })}
            />
          </div>
        </div>

        <button
          type="button"
          className="modal-backdrop bg-neutral/60 backdrop-blur-sm"
          onClick={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </dialog>
    </div>
  );
}

export default AdminProductsPage;
