"use client";

import {
  AlertCircle,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Tags,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminModal } from "@/components/admin/admin-modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, ApiError } from "@/lib/api";
import { formatPricePerKg, type Category } from "@/lib/categories";
import { uploadImageToImgbb } from "@/lib/upload";
import { cn } from "@/lib/utils";

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    if (error.details && typeof error.details === "object") {
      const values = Object.values(error.details as Record<string, unknown>)
        .filter((value) => typeof value === "string")
        .join(" ");
      if (values) return values;
    }
    return error.message;
  }
  return fallback;
}

function CategoryFormModal({
  category,
  onClose,
  onSaved,
}: {
  category: Category | null;
  onClose: () => void;
  onSaved: (category: Category) => void;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [shortDescription, setShortDescription] = useState(
    category?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState(category?.image ?? "");
  const [pricePerKg, setPricePerKg] = useState(
    category ? String(category.pricePerKg) : ""
  );
  const [acceptedExamples, setAcceptedExamples] = useState(
    category?.acceptedExamples.join(", ") ?? ""
  );
  const [active, setActive] = useState(category?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewImage = /^(https?:\/\/|\/)/i.test(image.trim())
    ? image.trim()
    : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedImage = image.trim();
    const numericPrice = Number(pricePerKg);

    if (trimmedName.length < 2) {
      setError("Category name must be at least 2 characters.");
      return;
    }
    if (!trimmedDescription) {
      setError("Please enter a category description.");
      return;
    }
    if (!/^(https?:\/\/|\/)/i.test(trimmedImage)) {
      setError("Image must be an https:// URL or a site path starting with /.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Price per kg must be a non-negative number.");
      return;
    }

    const payload = {
      name: trimmedName,
      description: trimmedDescription,
      image: trimmedImage,
      pricePerKg: numericPrice,
      active,
      acceptedExamples: acceptedExamples
        .split(/[,\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
      ...(shortDescription.trim()
        ? { shortDescription: shortDescription.trim() }
        : {}),
    };

    setSaving(true);
    try {
      const saved = category
        ? await apiFetch<Category>(`/api/admin/categories/${category.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<Category>("/api/admin/categories", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      toast.success(
        category ? "Category updated successfully." : "Category created successfully."
      );
      onSaved(saved);
    } catch (err) {
      setError(
        errorMessage(err, "We could not save the category. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={category ? "Edit waste category" : "Add waste category"}
      description={
        category
          ? "Update pricing, images, descriptions or active status."
          : "Create a category customers can choose when requesting a pickup."
      }
      onClose={() => {
        if (!saving) onClose();
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
          <div className="space-y-1.5">
            <Label htmlFor="category-name">Category name</Label>
            <Input
              id="category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Plastic"
              maxLength={80}
              className="h-10 bg-background/80 text-sm"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category-price">Price per kg</Label>
            <Input
              id="category-price"
              type="number"
              min={0}
              step="0.01"
              value={pricePerKg}
              onChange={(event) => setPricePerKg(event.target.value)}
              placeholder="0.00"
              className="h-10 bg-background/80 text-sm"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category-short">Short description (optional)</Label>
          <Input
            id="category-short"
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
            placeholder="Shown on category cards — generated from the description if left blank"
            maxLength={180}
            className="h-10 bg-background/80 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category-description">Description</Label>
          <textarea
            id="category-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the category and how the waste is processed."
            rows={4}
            maxLength={2000}
            className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
          <div className="space-y-1.5">
            <Label htmlFor="category-image">Category image URL or path</Label>
            <div className="flex items-center gap-2">
              <Input
                id="category-image"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://... or /categories/plastic.svg"
                className="h-10 bg-background/80 text-sm"
                required
              />
              <label className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10 shrink-0 cursor-pointer gap-1.5 px-3")}>
                {uploadingImage ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                {uploadingImage ? "Uploading" : "Upload"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  disabled={uploadingImage}
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    setUploadingImage(true);
                    try {
                      const url = await uploadImageToImgbb(file);
                      setImage(url);
                      toast.success("Image uploaded.");
                    } catch (err) {
                      toast.error(errorMessage(err, "Could not upload image."));
                    } finally {
                      setUploadingImage(false);
                    }
                  }}
                />
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              Upload an image (ImgBB) or paste a URL / built-in path such as /categories/plastic.svg.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="text-sm leading-none font-medium">Preview</span>
            <div
              role="img"
              aria-label="Category image preview"
              className={cn(
                "h-20 w-full rounded-xl border border-border/70 bg-secondary bg-cover bg-center",
                !previewImage && "flex items-center justify-center text-muted-foreground"
              )}
              style={
                previewImage
                  ? { backgroundImage: `url("${previewImage.replace(/"/g, "%22")}")` }
                  : undefined
              }
            >
              {!previewImage && <Tags className="size-5" />}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category-examples">
            Accepted examples (optional, comma-separated)
          </Label>
          <Input
            id="category-examples"
            value={acceptedExamples}
            onChange={(event) => setAcceptedExamples(event.target.value)}
            placeholder="PET bottles, Plastic containers, Packaging films"
            className="h-10 bg-background/80 text-sm"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-secondary/40 p-4">
          <input
            type="checkbox"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
            className="mt-0.5 size-4 accent-primary"
          />
          <span>
            <span className="block text-sm font-semibold">Active category</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
              Inactive categories stay in admin and existing records, but are
              hidden from the public website and new pickup requests.
            </span>
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-4 text-sm"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="lg"
            className="h-10 px-4 text-sm"
            disabled={saving}
          >
            {saving && <Loader2 className="size-4 animate-spin" />}
            {saving
              ? "Saving..."
              : category
                ? "Save changes"
                : "Create category"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}

export function CategoriesManager({
  initialFormOpen = false,
}: {
  initialFormOpen?: boolean;
}) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(initialFormOpen);
  const [editing, setEditing] = useState<Category | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchCategories = useCallback(
    () => apiFetch<Category[]>("/api/admin/categories"),
    []
  );

  const load = useCallback(async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        errorMessage(err, "We could not load waste categories right now.")
      );
    }
  }, [fetchCategories]);

  useEffect(() => {
    let cancelled = false;
    fetchCategories()
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          errorMessage(err, "We could not load waste categories right now.")
        );
      });
    return () => {
      cancelled = true;
    };
  }, [fetchCategories]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setFormOpen(true);
  };

  const handleSaved = (saved: Category) => {
    setCategories((current) => {
      if (!current) return [saved];
      const exists = current.some((item) => item.id === saved.id);
      const next = exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...current];
      return next.sort((a, b) => a.name.localeCompare(b.name));
    });
    setFormOpen(false);
    setEditing(null);
  };

  const toggleActive = async (category: Category) => {
    setBusyId(category.id);
    try {
      const updated = await apiFetch<Category>(
        `/api/admin/categories/${category.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ active: !category.active }),
        }
      );
      setCategories((current) =>
        current?.map((item) => (item.id === updated.id ? updated : item)) ?? null
      );
      toast.success(
        updated.active
          ? `${updated.name} is now active.`
          : `${updated.name} is now inactive.`
      );
    } catch (err) {
      toast.error(errorMessage(err, "Could not update category status."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Delete "${category.name}"? If it is used in any collection record, it will be deactivated instead of deleted.`
    );
    if (!confirmed) return;

    setBusyId(category.id);
    try {
      const result = await apiFetch<{
        action: "deleted" | "deactivated";
        category?: Category;
      }>(`/api/admin/categories/${category.id}`, { method: "DELETE" });

      if (result.action === "deactivated" && result.category) {
        const updated = result.category;
        setCategories((current) =>
          current?.map((item) => (item.id === updated.id ? updated : item)) ??
          null
        );
        toast.info(
          "This category is used in collection records, so it was deactivated instead of deleted."
        );
      } else {
        setCategories((current) =>
          current?.filter((item) => item.id !== category.id) ?? null
        );
        toast.success("Category deleted successfully.");
      }
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete category."));
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = categories?.filter((item) => item.active).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Admin · Catalogue
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Waste Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Create and manage the categories customers can book. Active
            categories appear on the public website and in new pickup requests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-3.5 text-sm"
            onClick={() => void load()}
            aria-label="Refresh categories"
          >
            <RefreshCw className="size-4" />
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-10 px-4 text-sm"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            Add category
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {categories ? `${categories.length} total` : "Loading..."}
        </span>
        {categories && (
          <span>{activeCount} active</span>
        )}
        <span>
          Categories used in collection records are deactivated instead of
          deleted.
        </span>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-destructive">{loadError}</span>
          <button
            type="button"
            onClick={() => void load()}
            className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}
          >
            Try again
          </button>
        </div>
      ) : !categories ? (
        <div className="flex items-center justify-center rounded-3xl border border-border/70 bg-card py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Tags className="size-7" />
          </span>
          <h2 className="font-heading mt-4 text-lg font-bold">
            No categories yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Create your first waste category so customers can start requesting
            pickups.
          </p>
          <Button
            type="button"
            size="lg"
            className="mt-5 h-10 px-4 text-sm"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            Add category
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {categories.map((category) => {
            const busy = busyId === category.id;
            return (
              <article
                key={category.id}
                className={cn(
                  "flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-xs sm:flex-row",
                  !category.active && "bg-card/70"
                )}
              >
                <div
                  role="img"
                  aria-label={`${category.name} image`}
                  className="h-32 w-full shrink-0 rounded-xl border border-border/70 bg-secondary bg-cover bg-center sm:h-28 sm:w-36"
                  style={{
                    backgroundImage: `url("${category.image.replace(/"/g, "%22")}")`,
                  }}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-heading truncate text-base font-bold">
                        {category.name}
                      </h2>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {category.shortDescription}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase",
                        category.active
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          category.active ? "bg-primary" : "bg-muted-foreground"
                        )}
                      />
                      {category.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-semibold text-foreground">
                      {formatPricePerKg(category.pricePerKg)}
                    </span>
                    <span className="text-muted-foreground">
                      {category.acceptedExamples.length} accepted example
                      {category.acceptedExamples.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      disabled={busy}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-8 px-3"
                      )}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleActive(category)}
                      disabled={busy}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-8 px-3"
                      )}
                    >
                      {busy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Power className="size-3.5" />
                      )}
                      {category.active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(category)}
                      disabled={busy}
                      className={cn(
                        buttonVariants({ variant: "destructive", size: "sm" }),
                        "h-8 px-3"
                      )}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <CategoryFormModal
          category={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
