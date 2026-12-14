import { useState } from "react";
import { uploadImageToImageKit } from "../lib/imagekitUpload.js";
import { IK_PRESETS, imageKitOptimizedUrl } from "../lib/imageKitUrl.js";

export function AdminProductForm({ initial, saving, error, getToken, onCancel, onSubmit }) {

    const [slug, setSlug] = useState(initial?.slug ?? "");
    const [name, setName] = useState(initial?.name ?? "");
    const [category, setCategory] = useState(initial?.category ?? "General");
    const [description, setDescription] = useState(initial?.description ?? "");
    const [priceCents, setPriceCents] = useState(initial ? String(initial.priceCents / 100) : "");
    const [currency, setCurrency] = useState(initial?.currency ?? "usd");
    const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
    const [imageKitFileId, setImageKitFileId] = useState(initial?.imageKitFileId ?? "");
    const [active, setActive] = useState(initial?.active ?? true);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadError, setUploadError] = useState(null);


    function handleSubmit(e) {

        e.preventDefault();

        const dollars = Number.parseFloat(priceCents);

        if (Number.isNaN(dollars) || dollars <= 0) return;

        const body = {
            slug: slug.trim(),
            name: name.trim(),
            category: category.trim() || "General",
            description: description.trim(),
            priceCents: Math.round(dollars * 100),
            currency: currency.trim().toLowerCase(),
            imageUrl: imageUrl.trim() || null,
            imageKitFileId: imageKitFileId.trim() || null,
            active,
        };


        if (initial) {
            const patch = {};
            if (body.name !== initial.name) patch.name = body.name;
            if (body.category !== (initial.category ?? "General")) patch.category = body.category;
            if (body.description !== initial.description) patch.description = body.description;
            if (body.priceCents !== initial.priceCents) patch.priceCents = body.priceCents;
            if (body.currency !== initial.currency) patch.currency = body.currency;
            if ((body.imageUrl ?? "") !== (initial.imageUrl ?? "")) patch.imageUrl = body.imageUrl;
            if ((body.imageKitFileId ?? null) !== (initial.imageKitFileId ?? null)) {
                patch.imageKitFileId = body.imageKitFileId;
            }
            if (body.active !== initial.active) patch.active = body.active;
            if (Object.keys(patch).length === 0) {
                onCancel();
                return;
            }
            onSubmit(patch);
        } else {
            onSubmit(body);
        }
    }


    async function handleImageUpload(e) {

        const file = e.target.files?.[0];
        e.target.value = "";

        if (!file) return;

        setUploadError(null);

        if (file.size > 10 * 1024 * 1024) {
            setUploadError("File is too large (max 10MB).");
            return;
        }


        const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : ".jpg";
        const base = (slug.trim() || "product").replace(/[^\w-]+/g, "-").slice(0, 80);

        setUploadingImage(true);

        try {
            const { url, fileId } = await uploadImageToImageKit(file, getToken, {
                fileName: `${base}-${Date.now()}${ext}`,
            });

            setImageUrl(url);

            setImageKitFileId(fileId ?? "");

        } catch (err) {

            setUploadError(err instanceof Error ? err.message : "Upload failed");

        } finally {

            setUploadingImage(false);
        }

    }

    const labelCls = "mb-1.5 block text-xs font-semibold text-base-content/70";

    return (
        <form className="mt-5 flex flex-col gap-5" onSubmit={handleSubmit}>
            <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mono-label mb-3 text-base-content/45">Basics</legend>

                <label className="block">
                    <span className={labelCls}>Name</span>
                    <input
                        className="input w-full"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </label>

                <label className="block">
                    <span className={labelCls}>Slug</span>
                    <input
                        className="input w-full font-mono text-sm"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        required
                        disabled={Boolean(initial)}
                    />
                </label>

                <label className="block sm:col-span-2">
                    <span className={labelCls}>Category</span>
                    <input
                        className="input w-full"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="e.g. Audio, Workspace"
                        required
                    />
                </label>

                <label className="block sm:col-span-2">
                    <span className={labelCls}>Description</span>
                    <textarea
                        className="textarea h-24 w-full"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </label>
            </fieldset>

            <fieldset className="grid grid-cols-2 gap-4">
                <legend className="mono-label mb-3 text-base-content/45">Pricing</legend>
                <label className="block">
                    <span className={labelCls}>Price (USD)</span>
                    <input
                        className="input w-full font-mono"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={priceCents}
                        onChange={(e) => setPriceCents(e.target.value)}
                        required
                    />
                </label>

                <label className="block">
                    <span className={labelCls}>Currency</span>
                    <input
                        className="input w-full font-mono uppercase"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        required
                    />
                </label>
            </fieldset>

            <fieldset>
                <legend className="mono-label mb-3 text-base-content/45">Image</legend>

                <div className="flex gap-4">
                    <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-base-300 bg-base-200">
                        {imageUrl ? (
                            <img
                                src={imageKitOptimizedUrl(imageUrl, IK_PRESETS.formPreview)}
                                alt=""
                                className="h-full w-full object-contain"
                                decoding="async"
                            />
                        ) : (
                            <span className="text-[10px] uppercase tracking-wider text-base-content/35">No image</span>
                        )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                        <label className="flex cursor-pointer flex-wrap items-center gap-2 rounded-field border border-dashed border-base-300 px-3 py-2.5 transition-colors hover:border-primary/50 hover:bg-primary/5">
                            <span className="btn btn-secondary btn-sm shrink-0">
                                {uploadingImage ? (
                                    <span className="loading loading-spinner loading-xs" />
                                ) : (
                                    "Upload to ImageKit"
                                )}
                            </span>

                            <span className="text-xs text-base-content/55">PNG, JPG, WebP, GIF · max 10MB</span>

                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                className="hidden"
                                disabled={uploadingImage || saving}
                                onChange={handleImageUpload}
                            />
                        </label>

                        <label className="block">
                            <span className="mb-1 block text-xs text-base-content/55">Image URL (any HTTPS URL)</span>
                            <input
                                className="input input-sm w-full"
                                type="url"
                                value={imageUrl}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    if (v !== imageUrl) setImageKitFileId("");
                                    setImageUrl(v);
                                }}
                                placeholder="https://..."
                            />
                        </label>

                        {uploadError ? (
                            <span className="block text-xs text-error" role="alert">
                                {uploadError}
                            </span>
                        ) : null}
                    </div>
                </div>
            </fieldset>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-field border border-base-300 px-4 py-3">
                <span>
                    <span className="block text-sm font-semibold text-base-content">Active in store</span>
                    <span className="block text-xs text-base-content/55">Visible to customers in the catalog</span>
                </span>
                <input
                    type="checkbox"
                    className="toggle toggle-primary"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                />
            </label>

            {error ? (
                <div role="alert" className="alert alert-error text-sm">
                    Save failed (check slug unique &amp; fields).
                </div>
            ) : null}

            <div className="modal-action mt-1 border-t border-base-300 pt-4">
                <button type="button" className="btn btn-ghost" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary min-w-24" disabled={saving || uploadingImage}>
                    {saving ? <span className="loading loading-spinner loading-sm" /> : "Save"}
                </button>
            </div>
        </form>
    );
}
