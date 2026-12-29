"use client";

import {
  AlertCircle,
  Loader2,
  MapPinned,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminModal } from "@/components/admin/admin-modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, ApiError } from "@/lib/api";
import type { ServiceArea } from "@/lib/areas";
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

function AreaFormModal({
  area,
  onClose,
  onSaved,
}: {
  area: ServiceArea | null;
  onClose: () => void;
  onSaved: (area: ServiceArea) => void;
}) {
  const [name, setName] = useState(area?.name ?? "");
  const [city, setCity] = useState(area?.city ?? "");
  const [description, setDescription] = useState(area?.description ?? "");
  const [active, setActive] = useState(area?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Area name must be at least 2 characters.");
      return;
    }
    if (city.trim().length < 2) {
      setError("City or district must be at least 2 characters.");
      return;
    }
    if (!description.trim()) {
      setError("Please enter a short description for this area.");
      return;
    }

    const payload = {
      name: name.trim(),
      city: city.trim(),
      description: description.trim(),
      active,
    };

    setSaving(true);
    try {
      const saved = area
        ? await apiFetch<ServiceArea>(`/api/admin/areas/${area.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<ServiceArea>("/api/admin/areas", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      toast.success(
        area ? "Service area updated successfully." : "Service area created successfully."
      );
      onSaved(saved);
    } catch (err) {
      setError(
        errorMessage(err, "We could not save the service area. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={area ? "Edit service area" : "Add service area"}
      description={
        area
          ? "Update coverage details or active status."
          : "Define an area where customers can request waste pickups."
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

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="area-name">Area name</Label>
            <Input
              id="area-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Dhanmondi"
              maxLength={100}
              className="h-10 bg-background/80 text-sm"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="area-city">City or district</Label>
            <Input
              id="area-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="e.g. Dhaka"
              maxLength={100}
              className="h-10 bg-background/80 text-sm"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="area-description">Short description</Label>
          <textarea
            id="area-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the neighbourhoods or coverage included in this area."
            rows={4}
            maxLength={500}
            className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            required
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
            <span className="block text-sm font-semibold">Active service area</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
              Inactive areas remain visible in admin but cannot be selected by
              customers when requesting a pickup.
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
              : area
                ? "Save changes"
                : "Create service area"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}

export function AreasManager({
  initialFormOpen = false,
}: {
  initialFormOpen?: boolean;
}) {
  const [areas, setAreas] = useState<ServiceArea[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(initialFormOpen);
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchAreas = useCallback(
    () => apiFetch<ServiceArea[]>("/api/admin/areas"),
    []
  );

  const load = useCallback(async () => {
    try {
      const data = await fetchAreas();
      setAreas(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        errorMessage(err, "We could not load service areas right now.")
      );
    }
  }, [fetchAreas]);

  useEffect(() => {
    let cancelled = false;
    fetchAreas()
      .then((data) => {
        if (cancelled) return;
        setAreas(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          errorMessage(err, "We could not load service areas right now.")
        );
      });
    return () => {
      cancelled = true;
    };
  }, [fetchAreas]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (area: ServiceArea) => {
    setEditing(area);
    setFormOpen(true);
  };

  const sortAreas = (items: ServiceArea[]) =>
    [...items].sort(
      (a, b) =>
        a.city.localeCompare(b.city) || a.name.localeCompare(b.name)
    );

  const handleSaved = (saved: ServiceArea) => {
    setAreas((current) => {
      if (!current) return [saved];
      const exists = current.some((item) => item.id === saved.id);
      const next = exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved];
      return sortAreas(next);
    });
    setFormOpen(false);
    setEditing(null);
  };

  const toggleActive = async (area: ServiceArea) => {
    setBusyId(area.id);
    try {
      const updated = await apiFetch<ServiceArea>(`/api/admin/areas/${area.id}`, {
        method: "PATCH",
        body: JSON.stringify({ active: !area.active }),
      });
      setAreas((current) =>
        current?.map((item) => (item.id === updated.id ? updated : item)) ?? null
      );
      toast.success(
        updated.active
          ? `${updated.name} is now active.`
          : `${updated.name} is now inactive.`
      );
    } catch (err) {
      toast.error(errorMessage(err, "Could not update service area status."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (area: ServiceArea) => {
    const confirmed = window.confirm(
      `Delete "${area.name}, ${area.city}"? If it is used in any collection record, it will be deactivated instead of deleted.`
    );
    if (!confirmed) return;

    setBusyId(area.id);
    try {
      const result = await apiFetch<{
        action: "deleted" | "deactivated";
        area?: ServiceArea;
      }>(`/api/admin/areas/${area.id}`, { method: "DELETE" });

      if (result.action === "deactivated" && result.area) {
        const updated = result.area;
        setAreas((current) =>
          current?.map((item) => (item.id === updated.id ? updated : item)) ??
          null
        );
        toast.info(
          "This area is used in collection records, so it was deactivated instead of deleted."
        );
      } else {
        setAreas((current) =>
          current?.filter((item) => item.id !== area.id) ?? null
        );
        toast.success("Service area deleted successfully.");
      }
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete service area."));
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = areas?.filter((item) => item.active).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Admin · Coverage
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Service Areas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Manage the cities and neighbourhoods where EcoSync offers pickup.
            Customers can only request collection from active service areas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-3.5 text-sm"
            onClick={() => void load()}
            aria-label="Refresh service areas"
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
            Add service area
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {areas ? `${areas.length} total` : "Loading..."}
        </span>
        {areas && <span>{activeCount} active</span>}
        <span>
          Areas used in collection records are deactivated instead of deleted.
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
      ) : !areas ? (
        <div className="flex items-center justify-center rounded-3xl border border-border/70 bg-card py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : areas.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <MapPinned className="size-7" />
          </span>
          <h2 className="font-heading mt-4 text-lg font-bold">
            No service areas yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Add the first area where customers can request waste collection.
          </p>
          <Button
            type="button"
            size="lg"
            className="mt-5 h-10 px-4 text-sm"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            Add service area
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {areas.map((area) => {
            const busy = busyId === area.id;
            return (
              <article
                key={area.id}
                className={cn(
                  "flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs",
                  !area.active && "bg-card/70"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
                      <MapPinned className="size-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-base font-bold">
                        {area.name}
                      </h2>
                      <p className="text-xs font-medium text-muted-foreground">
                        {area.city}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase",
                      area.active
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        area.active ? "bg-primary" : "bg-muted-foreground"
                      )}
                    />
                    {area.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {area.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(area)}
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
                    onClick={() => void toggleActive(area)}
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
                    {area.active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(area)}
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
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <AreaFormModal
          area={editing}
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
