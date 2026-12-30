"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  ImagePlus,
  Info,
  Loader2,
  MapPin,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
  Sparkles,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_URL, apiFetch, ApiError, getApiErrorMessage } from "@/lib/api";
import type { ServiceArea } from "@/lib/areas";
import { formatPricePerKg, type Category } from "@/lib/categories";
import {
  formatCurrency,
  formatDateOnly,
  MAX_REQUEST_ITEMS,
  PICKUP_TIME_SLOTS,
  todayDateInput,
  type CollectionRequest,
} from "@/lib/requests";
import { uploadImageToImgbb } from "@/lib/upload";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3 | 4;

const STEPS: Array<{ id: Step; title: string; hint: string }> = [
  { id: 1, title: "Waste categories", hint: "What should we collect?" },
  { id: 2, title: "Estimated quantities", hint: "Rough weights & details" },
  { id: 3, title: "Pickup details", hint: "Where and when" },
  { id: 4, title: "Review & submit", hint: "Confirm your request" },
];

type ItemDetail = {
  weight: string;
  description: string;
  imageUrl: string;
};

type PickupErrors = {
  address?: string;
  areaId?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  instructions?: string;
};

const EMPTY_DETAIL: ItemDetail = { weight: "", description: "", imageUrl: "" };

async function fetchPublicList<T>(path: string): Promise<T[]> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again."
    );
  }

  const payload = (await response.json().catch(() => null)) as {
    data?: unknown;
    error?: { message?: string };
  } | null;

  if (!response.ok || !Array.isArray(payload?.data)) {
    throw new Error(
      payload?.error?.message || `Request failed with status ${response.status}`
    );
  }

  return payload.data as T[];
}

function isValidImagePath(value: string) {
  return /^(https?:\/\/|\/)/i.test(value);
}

export function RequestPickupWizard() {
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);

  const [step, setStep] = useState<Step>(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [details, setDetails] = useState<Record<string, ItemDetail>>({});
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [uploadingImageFor, setUploadingImageFor] = useState<string | null>(null);

  const [address, setAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [instructions, setInstructions] = useState("");
  const [pickupErrors, setPickupErrors] = useState<PickupErrors>({});
  const [minDate] = useState(() => todayDateInput());

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<CollectionRequest | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetchPublicList<Category>("/api/categories"),
      fetchPublicList<ServiceArea>("/api/areas"),
    ])
      .then(([categoryList, areaList]) => {
        if (cancelled) return;
        setCategories(categoryList);
        setAreas(areaList);
        setCatalogError(null);
        setCatalogLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setCatalogLoading(false);
        setCatalogError(
          error instanceof Error
            ? error.message
            : "We could not load waste categories and service areas."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [catalogVersion]);

  const retryCatalog = useCallback(() => {
    setCatalogLoading(true);
    setCatalogError(null);
    setCatalogVersion((version) => version + 1);
  }, []);

  const reloadCatalogSilently = useCallback(() => {
    setCatalogVersion((version) => version + 1);
  }, []);

  const selectedCategories = useMemo(
    () =>
      selectedIds
        .map((id) => categories.find((category) => category.id === id))
        .filter((category): category is Category => Boolean(category)),
    [categories, selectedIds]
  );

  const estimatedTotal = useMemo(() => {
    const total = selectedCategories.reduce((sum, category) => {
      const weight = Number(details[category.id]?.weight);
      if (!Number.isFinite(weight) || weight <= 0) return sum;
      return sum + weight * category.pricePerKg;
    }, 0);
    return Math.round((total + Number.EPSILON) * 100) / 100;
  }, [details, selectedCategories]);

  const selectedArea = areas.find((area) => area.id === areaId) ?? null;

  const toggleCategory = (categoryId: string) => {
    setStepError(null);
    if (selectedIds.includes(categoryId)) {
      setSelectedIds(selectedIds.filter((id) => id !== categoryId));
      setItemErrors((previous) => {
        const next = { ...previous };
        delete next[categoryId];
        return next;
      });
      return;
    }
    if (selectedIds.length >= MAX_REQUEST_ITEMS) {
      setStepError(
        `You can select up to ${MAX_REQUEST_ITEMS} waste categories per request.`
      );
      return;
    }
    setSelectedIds([...selectedIds, categoryId]);
    setDetails((previous) =>
      previous[categoryId]
        ? previous
        : { ...previous, [categoryId]: { ...EMPTY_DETAIL } }
    );
  };

  const updateDetail = (
    categoryId: string,
    field: keyof ItemDetail,
    value: string
  ) => {
    setDetails((previous) => ({
      ...previous,
      [categoryId]: {
        ...(previous[categoryId] ?? EMPTY_DETAIL),
        [field]: value,
      },
    }));
    if (field === "weight") {
      setItemErrors((previous) => {
        if (!previous[categoryId]) return previous;
        const next = { ...previous };
        delete next[categoryId];
        return next;
      });
    }
  };

  const validateQuantities = () => {
    const errors: Record<string, string> = {};
    for (const category of selectedCategories) {
      const detail = details[category.id] ?? EMPTY_DETAIL;
      const weight = Number(detail.weight);
      if (
        !detail.weight.trim() ||
        !Number.isFinite(weight) ||
        weight < 0.1 ||
        weight > 10000
      ) {
        errors[category.id] = `Enter an estimated weight between 0.1 and 10000 kg for ${category.name}.`;
        continue;
      }
      if (detail.description.trim().length > 300) {
        errors[category.id] = `Description for ${category.name} cannot exceed 300 characters.`;
        continue;
      }
      if (
        detail.imageUrl.trim() &&
        !isValidImagePath(detail.imageUrl.trim())
      ) {
        errors[category.id] = `Waste image for ${category.name} must be an https:// URL or a site path starting with /.`;
      }
    }
    setItemErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepError("Please fix the highlighted quantities before continuing.");
      return false;
    }
    return true;
  };

  const validatePickup = () => {
    const errors: PickupErrors = {};
    const trimmedAddress = address.trim();
    if (trimmedAddress.length < 5 || trimmedAddress.length > 300) {
      errors.address = "Pickup address must be between 5 and 300 characters.";
    }
    if (!areaId || !areas.some((area) => area.id === areaId)) {
      errors.areaId = "Please select an active service area.";
    }
    if (!preferredDate) {
      errors.preferredDate = "Choose your preferred pickup date.";
    } else if (preferredDate < todayDateInput()) {
      errors.preferredDate = "Preferred pickup date cannot be in the past.";
    }
    if (
      !preferredTimeSlot ||
      !(PICKUP_TIME_SLOTS as readonly string[]).includes(preferredTimeSlot)
    ) {
      errors.preferredTimeSlot = "Choose a preferred pickup time slot.";
    }
    if (instructions.trim().length > 1000) {
      errors.instructions = "Additional instructions cannot exceed 1000 characters.";
    }
    setPickupErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepError("Please complete the pickup details before continuing.");
      return false;
    }
    return true;
  };

  const goNext = () => {
    setStepError(null);
    if (step === 1) {
      if (selectedIds.length === 0) {
        setStepError("Select at least one waste category to continue.");
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!validateQuantities()) return;
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!validatePickup()) return;
      setStep(4);
    }
  };

  const goBack = () => {
    setStepError(null);
    setSubmitError(null);
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step !== 4 || submitting) return;

    if (selectedCategories.length === 0) {
      setStep(1);
      setStepError("Select at least one waste category to continue.");
      return;
    }
    if (!validateQuantities()) {
      setStep(2);
      return;
    }
    if (!validatePickup()) {
      setStep(3);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const payload = {
      items: selectedCategories.map((category) => ({
        categoryId: category.id,
        estimatedWeightKg: Number(details[category.id]?.weight),
        description: details[category.id]?.description.trim() ?? "",
        imageUrl: details[category.id]?.imageUrl.trim() || undefined,
      })),
      pickup: {
        address: address.trim(),
        areaId,
        preferredDate,
        preferredTimeSlot,
        instructions: instructions.trim(),
      },
    };

    try {
      const created = await apiFetch<CollectionRequest>(
        "/api/customer/requests",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
      setCreatedRequest(created);
      toast.success("Your waste pickup request has been submitted.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We could not submit your pickup request. Please try again."
      );
      setSubmitError(message);
      toast.error("Could not submit pickup request.");
      if (
        error instanceof ApiError &&
        (error.code === "CATEGORY_UNAVAILABLE" || error.code === "AREA_UNAVAILABLE")
      ) {
        reloadCatalogSilently();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setCreatedRequest(null);
    setStep(1);
    setSelectedIds([]);
    setDetails({});
    setItemErrors({});
    setAddress("");
    setAreaId("");
    setPreferredDate("");
    setPreferredTimeSlot("");
    setInstructions("");
    setPickupErrors({});
    setStepError(null);
    setSubmitError(null);
    setSubmitting(false);
    reloadCatalogSilently();
  };

  if (createdRequest) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-3xl border border-primary/20 bg-card shadow-xl shadow-emerald-950/5">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-lime-400 to-teal-500" />
          <div className="p-6 sm:p-8">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CheckCircle2 className="size-8" />
            </span>
            <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Request confirmed
            </p>
            <h1 className="font-heading mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Your pickup request is in!
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              The EcoSync team will review your request and keep you updated as
              it moves from approval to scheduling and collection. You can
              cancel this request while it is Requested, Approved or Scheduled.
            </p>

            <div className="mt-6 grid gap-4 rounded-2xl border border-border/70 bg-secondary/30 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Request number
                </p>
                <p className="font-heading mt-1 text-xl font-bold tracking-wide">
                  {createdRequest.requestNumber}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Estimated collection fee
                </p>
                <p className="font-heading mt-1 text-xl font-bold text-primary">
                  {formatCurrency(createdRequest.estimatedTotal)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Collection status
                </p>
                <p className="mt-1 text-sm font-semibold">Requested</p>
              </div>
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Payment status
                </p>
                <p className="mt-1 text-sm font-semibold">Unpaid</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Preferred pickup
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {formatDateOnly(createdRequest.pickup.preferredDate)} ·{" "}
                  {createdRequest.pickup.preferredTimeSlot}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {createdRequest.pickup.address}, {createdRequest.pickup.areaName},{" "}
                  {createdRequest.pickup.city}
                </p>
              </div>
            </div>

            <p className="mt-5 flex items-start gap-2 rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              The estimated fee is based on the unit prices at the time of
              submission. The final fee will be calculated from the actual
              collected weight recorded by the operator.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={`/dashboard/requests/${createdRequest.id}`}
                className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
              >
                View request details
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/dashboard/requests"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 px-4 text-sm"
                )}
              >
                View all requests
              </Link>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-10 px-4 text-sm"
                onClick={resetWizard}
              >
                <Plus className="size-4" />
                Create another request
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Request Pickup
        </p>
        <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Request waste collection
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Tell us what waste you have, roughly how much it weighs, and where we
          should pick it up. You will review the estimated fee before
          submitting, and nothing is final until the actual weight is recorded.
        </p>
      </div>

      {/* Step indicator */}
      <ol className="grid gap-2 sm:grid-cols-4" aria-label="Request steps">
        {STEPS.map((item) => {
          const isDone = step > item.id;
          const isCurrent = step === item.id;
          return (
            <li
              key={item.id}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-3.5 py-3",
                isCurrent && "border-primary/40 bg-primary/5",
                isDone && "bg-card"
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  isCurrent
                    ? "bg-primary text-primary-foreground"
                    : isDone
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground"
                )}
              >
                {isDone ? <Check className="size-3.5" /> : item.id}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold">
                  {item.title}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {item.hint}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      {stepError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {stepError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
          {step === 1 && (
            <section aria-labelledby="step1-heading">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 id="step1-heading" className="font-heading text-xl font-bold">
                    Step 1 · Select waste categories
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose one or more categories. Only active categories managed
                    by EcoSync admins are shown here.
                  </p>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {selectedIds.length} selected
                </span>
              </div>

              {catalogLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="size-6 animate-spin text-muted-foreground" />
                </div>
              ) : catalogError ? (
                <div
                  role="alert"
                  className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-destructive">{catalogError}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={retryCatalog}
                  >
                    <RefreshCw className="size-3.5" />
                    Try again
                  </Button>
                </div>
              ) : categories.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-12 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Recycle className="size-6" />
                  </span>
                  <h3 className="font-heading mt-3 text-base font-bold">
                    No active waste categories
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    There are no active categories available for pickup requests
                    right now. Please check back soon.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((category) => {
                    const selected = selectedIds.includes(category.id);
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        aria-pressed={selected}
                        className={cn(
                          "group flex flex-col rounded-2xl border border-border/70 bg-background/60 p-3 text-left transition-all outline-none hover:border-primary/40 hover:bg-secondary/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                          selected &&
                            "border-primary/60 bg-primary/5 ring-2 ring-primary/20"
                        )}
                      >
                        <div className="relative">
                          <div
                            role="img"
                            aria-label={`${category.name} image`}
                            className="h-28 w-full rounded-xl border border-border/60 bg-secondary bg-cover bg-center"
                            style={{
                              backgroundImage: `url("${category.image.replace(/"/g, "%22")}")`,
                            }}
                          />
                          <span
                            className={cn(
                              "absolute top-2 right-2 flex size-6 items-center justify-center rounded-full border text-xs shadow-sm transition-colors",
                              selected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background/90 text-transparent"
                            )}
                            aria-hidden="true"
                          >
                            <Check className="size-3.5" />
                          </span>
                        </div>
                        <div className="mt-3 flex items-start justify-between gap-2">
                          <h3 className="font-heading text-sm font-bold">
                            {category.name}
                          </h3>
                          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                            {formatPricePerKg(category.pricePerKg)}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {category.shortDescription}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
                <p className="hidden text-xs text-muted-foreground sm:block">
                  You can change your selection at any time before submitting.
                </p>
                <Button
                  type="button"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={goNext}
                  disabled={catalogLoading || selectedIds.length === 0}
                >
                  Next: Quantities
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section aria-labelledby="step2-heading">
              <h2 id="step2-heading" className="font-heading text-xl font-bold">
                Step 2 · Estimated waste quantities
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Give us your best estimate for each selected category. The
                operator will record the actual weight after collection.
              </p>

              <div className="mt-5 space-y-4">
                {selectedCategories.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      No categories selected yet.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => setStep(1)}
                    >
                      Go back and select categories
                    </Button>
                  </div>
                ) : (
                  selectedCategories.map((category) => {
                    const detail = details[category.id] ?? EMPTY_DETAIL;
                    const weight = Number(detail.weight);
                    const validWeight =
                      detail.weight.trim() !== "" &&
                      Number.isFinite(weight) &&
                      weight > 0;
                    const imageUrl = detail.imageUrl.trim();
                    const preview =
                      imageUrl && isValidImagePath(imageUrl) ? imageUrl : null;
                    const error = itemErrors[category.id];
                    return (
                      <div
                        key={category.id}
                        className={cn(
                          "rounded-2xl border border-border/70 bg-background/50 p-4",
                          error && "border-destructive/40 bg-destructive/5"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              role="img"
                              aria-label={`${category.name} image`}
                              className="size-12 shrink-0 rounded-xl border border-border/60 bg-secondary bg-cover bg-center"
                              style={{
                                backgroundImage: `url("${category.image.replace(/"/g, "%22")}")`,
                              }}
                            />
                            <div className="min-w-0">
                              <h3 className="font-heading truncate text-base font-bold">
                                {category.name}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {formatPricePerKg(category.pricePerKg)}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                            {validWeight
                              ? `~ ${formatCurrency(weight * category.pricePerKg)}`
                              : "Estimate pending"}
                          </span>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label htmlFor={`weight-${category.id}`}>
                              Estimated weight (kg){" "}
                              <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              id={`weight-${category.id}`}
                              type="number"
                              inputMode="decimal"
                              min={0.1}
                              max={10000}
                              step="0.1"
                              value={detail.weight}
                              onChange={(event) =>
                                updateDetail(category.id, "weight", event.target.value)
                              }
                              placeholder="e.g. 4.5"
                              aria-invalid={Boolean(error)}
                              className="h-10 bg-background/80 text-sm"
                            />
                            <p className="text-[11px] text-muted-foreground">
                              Between 0.1 and 10,000 kg. Used for the initial
                              estimate only.
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor={`description-${category.id}`}>
                              Description{" "}
                              <span className="font-normal text-muted-foreground">
                                (optional)
                              </span>
                            </Label>
                            <Input
                              id={`description-${category.id}`}
                              value={detail.description}
                              onChange={(event) =>
                                updateDetail(
                                  category.id,
                                  "description",
                                  event.target.value
                                )
                              }
                              placeholder="e.g. Flattened cardboard boxes"
                              maxLength={300}
                              className="h-10 bg-background/80 text-sm"
                            />
                          </div>

                          <div className="space-y-1.5 sm:col-span-2">
                            <Label htmlFor={`image-${category.id}`}>
                              Waste image URL{" "}
                              <span className="font-normal text-muted-foreground">
                                (optional)
                              </span>
                            </Label>
                            <div className="flex items-center gap-3">
                              <Input
                                id={`image-${category.id}`}
                                value={detail.imageUrl}
                                onChange={(event) =>
                                  updateDetail(
                                    category.id,
                                    "imageUrl",
                                    event.target.value
                                  )
                                }
                                placeholder="https://... or /path/to/photo.jpg"
                                className="h-10 bg-background/80 text-sm"
                              />
                              <label className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10 shrink-0 cursor-pointer gap-1.5 px-3")}>
                                {uploadingImageFor === category.id ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                                {uploadingImageFor === category.id ? "Uploading" : "Upload"}
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp,image/gif"
                                  className="hidden"
                                  disabled={uploadingImageFor !== null}
                                  onChange={async (event) => {
                                    const file = event.target.files?.[0];
                                    event.target.value = "";
                                    if (!file) return;
                                    setUploadingImageFor(category.id);
                                    try {
                                      const url = await uploadImageToImgbb(file);
                                      updateDetail(category.id, "imageUrl", url);
                                      toast.success("Image uploaded.");
                                    } catch (err) {
                                      toast.error(getApiErrorMessage(err, "Could not upload image."));
                                    } finally {
                                      setUploadingImageFor(null);
                                    }
                                  }}
                                />
                              </label>
                              <div
                                role="img"
                                aria-label={
                                  preview
                                    ? `${category.name} waste image preview`
                                    : "No waste image preview"
                                }
                                className="size-10 shrink-0 rounded-lg border border-border/70 bg-secondary bg-cover bg-center"
                                style={
                                  preview
                                    ? {
                                        backgroundImage: `url("${preview.replace(/"/g, "%22")}")`,
                                      }
                                    : undefined
                                }
                              />
                            </div>
                            <p className="text-[11px] text-muted-foreground">Upload a photo (ImgBB) or paste an image URL.</p>
                          </div>
                        </div>

                        {error && (
                          <p
                            role="alert"
                            className="mt-3 flex items-start gap-1.5 text-xs font-medium text-destructive"
                          >
                            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                            {error}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={goBack}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={goNext}
                  disabled={selectedCategories.length === 0}
                >
                  Next: Pickup details
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 3 && (
            <section aria-labelledby="step3-heading">
              <h2 id="step3-heading" className="font-heading text-xl font-bold">
                Step 3 · Pickup information
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell us where and when to collect your waste. You can only
                choose service areas that are currently active.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pickup-address">
                    Pickup address <span className="text-destructive">*</span>
                  </Label>
                  <textarea
                    id="pickup-address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    rows={3}
                    maxLength={300}
                    placeholder="House / flat, road, landmark, neighbourhood"
                    aria-invalid={Boolean(pickupErrors.address)}
                    className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
                  />
                  {pickupErrors.address ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {pickupErrors.address}
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      Include enough detail for the operator to find you.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pickup-area">
                    City / service area <span className="text-destructive">*</span>
                  </Label>
                  {catalogLoading ? (
                    <div className="flex h-10 items-center gap-2 rounded-lg border border-border/70 bg-secondary/40 px-3 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      Loading service areas...
                    </div>
                  ) : catalogError ? (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                      {catalogError}{" "}
                      <button
                        type="button"
                        onClick={retryCatalog}
                        className="font-semibold underline"
                      >
                        Retry
                      </button>
                    </div>
                  ) : areas.length === 0 ? (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                      No active service areas are available right now.
                    </div>
                  ) : (
                    <select
                      id="pickup-area"
                      value={areaId}
                      onChange={(event) => {
                        setAreaId(event.target.value);
                        setPickupErrors((previous) => ({
                          ...previous,
                          areaId: undefined,
                        }));
                      }}
                      aria-invalid={Boolean(pickupErrors.areaId)}
                      className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
                    >
                      <option value="">Select an active area</option>
                      {areas.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.name} — {area.city}
                        </option>
                      ))}
                    </select>
                  )}
                  {pickupErrors.areaId ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {pickupErrors.areaId}
                    </p>
                  ) : (
                    selectedArea && (
                      <p className="text-[11px] text-muted-foreground">
                        {selectedArea.description}
                      </p>
                    )
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pickup-date">
                    Preferred pickup date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="pickup-date"
                    type="date"
                    min={minDate}
                    value={preferredDate}
                    onChange={(event) => {
                      setPreferredDate(event.target.value);
                      setPickupErrors((previous) => ({
                        ...previous,
                        preferredDate: undefined,
                      }));
                    }}
                    aria-invalid={Boolean(pickupErrors.preferredDate)}
                    className="h-10 bg-background/80 text-sm"
                  />
                  {pickupErrors.preferredDate ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {pickupErrors.preferredDate}
                    </p>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      The operator will confirm the final pickup schedule.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pickup-slot">
                    Preferred time slot <span className="text-destructive">*</span>
                  </Label>
                  <select
                    id="pickup-slot"
                    value={preferredTimeSlot}
                    onChange={(event) => {
                      setPreferredTimeSlot(event.target.value);
                      setPickupErrors((previous) => ({
                        ...previous,
                        preferredTimeSlot: undefined,
                      }));
                    }}
                    aria-invalid={Boolean(pickupErrors.preferredTimeSlot)}
                    className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
                  >
                    <option value="">Select a time slot</option>
                    {PICKUP_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {pickupErrors.preferredTimeSlot ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {pickupErrors.preferredTimeSlot}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pickup-instructions">
                    Additional instructions{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </Label>
                  <textarea
                    id="pickup-instructions"
                    value={instructions}
                    onChange={(event) => setInstructions(event.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Gate code, floor, preferred entrance, special handling notes..."
                    className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                  />
                  {pickupErrors.instructions ? (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {pickupErrors.instructions}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={goBack}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={goNext}
                  disabled={catalogLoading || areas.length === 0}
                >
                  Review request
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </section>
          )}

          {step === 4 && (
            <section aria-labelledby="step4-heading">
              <h2 id="step4-heading" className="font-heading text-xl font-bold">
                Step 4 · Review your request
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Check the details below. The estimated fee uses current prices
                and your estimated weights; the final fee will be based on
                actual collected weight.
              </p>

              <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                <div className="space-y-5">
                  <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      <Recycle className="size-4 text-primary" />
                      Selected categories
                    </h3>
                    <ul className="mt-3 divide-y divide-border/70">
                      {selectedCategories.map((category) => {
                        const detail = details[category.id] ?? EMPTY_DETAIL;
                        const weight = Number(detail.weight) || 0;
                        const lineTotal = weight * category.pricePerKg;
                        const imageUrl = detail.imageUrl.trim();
                        const preview =
                          imageUrl && isValidImagePath(imageUrl)
                            ? imageUrl
                            : null;
                        return (
                          <li
                            key={category.id}
                            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <div
                              role="img"
                              aria-label={`${category.name} image`}
                              className="size-11 shrink-0 rounded-xl border border-border/60 bg-secondary bg-cover bg-center"
                              style={{
                                backgroundImage: `url("${category.image.replace(/"/g, "%22")}")`,
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                                <p className="text-sm font-semibold">
                                  {category.name}
                                </p>
                                <p className="text-sm font-bold">
                                  {formatCurrency(lineTotal)}
                                </p>
                              </div>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {weight} kg × {formatPricePerKg(category.pricePerKg)}
                              </p>
                              {detail.description.trim() && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {detail.description.trim()}
                                </p>
                              )}
                              {preview && (
                                <p className="mt-1 truncate text-[11px] text-muted-foreground">
                                  Image:{" "}
                                  <span className="break-all">{preview}</span>
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      <MapPin className="size-4 text-primary" />
                      Pickup information
                    </h3>
                    <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-muted-foreground">Address</dt>
                        <dd className="mt-0.5 font-medium break-words">
                          {address.trim()}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          City / service area
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {selectedArea
                            ? `${selectedArea.name}, ${selectedArea.city}`
                            : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Preferred date & time
                        </dt>
                        <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                          <CalendarDays className="size-3.5 text-primary" />
                          {formatDateOnly(preferredDate)}
                          <Clock className="ml-1 size-3.5 text-primary" />
                          {preferredTimeSlot || "—"}
                        </dd>
                      </div>
                      {instructions.trim() && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-muted-foreground">
                            Additional instructions
                          </dt>
                          <dd className="mt-0.5 font-medium break-words">
                            {instructions.trim()}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>

                <aside className="h-fit rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/8 via-card to-card p-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-primary uppercase">
                    <Sparkles className="size-3" />
                    Estimated fee
                  </span>
                  <p className="font-heading mt-3 text-3xl font-bold tracking-tight text-primary">
                    {formatCurrency(estimatedTotal)}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Calculated from your estimated weights and the saved price
                    per kg for each category.
                  </p>

                  <div className="mt-4 space-y-2 border-t border-border/70 pt-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        Collection status
                      </span>
                      <span className="font-semibold">Requested</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Payment status</span>
                      <span className="font-semibold">Unpaid</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        Categories selected
                      </span>
                      <span className="font-semibold">
                        {selectedCategories.length}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 flex items-start gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                    <Scale className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    The operator records the actual weight after collection and
                    the final fee is recalculated from that weight using these
                    saved unit prices.
                  </p>

                  <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                    <Truck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    An admin will review your request and assign an operator.
                  </p>
                </aside>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {submitError}
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={goBack}
                  disabled={submitting}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  className="h-10 px-5 text-sm"
                  disabled={submitting || selectedCategories.length === 0}
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                  {submitting ? "Submitting request..." : "Submit request"}
                </Button>
              </div>
            </section>
          )}
        </div>
      </form>
    </div>
  );
}
