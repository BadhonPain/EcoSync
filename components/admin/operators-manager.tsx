"use client";

import {
  AlertCircle,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { AdminModal } from "@/components/admin/admin-modal";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/requests/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type {
  OperatorAccount,
  OperatorDeleteResult,
  OperatorDetail,
} from "@/lib/operators";
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatWeight,
} from "@/lib/requests";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,20}$/;

type StatusFilter = "all" | "active" | "inactive";
type SortOrder = "newest" | "oldest" | "name" | "email";

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OP";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase() || "OP";
}

function OperatorStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase",
        active
          ? "bg-primary/10 text-primary"
          : "bg-muted text-muted-foreground"
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          active ? "bg-primary" : "bg-muted-foreground"
        )}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  hint?: ReactNode;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          maxLength={72}
          className="h-10 bg-background/80 pr-11 text-sm"
          required={required}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground"
        >
          {visible ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )}
        </button>
      </div>
      {hint ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function OperatorFormModal({
  operator,
  onClose,
  onSaved,
}: {
  operator: OperatorAccount | null;
  onClose: () => void;
  onSaved: (operator: OperatorAccount) => void;
}) {
  const editing = operator !== null;
  const [name, setName] = useState(operator?.name ?? "");
  const [email, setEmail] = useState(operator?.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(operator?.phoneNumber ?? "");
  const [password, setPassword] = useState("");
  const [active, setActive] = useState(operator?.active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phoneNumber.trim();

    if (trimmedName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (trimmedName.length > 80) {
      setError("Full name cannot exceed 80 characters.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!PHONE_PATTERN.test(trimmedPhone)) {
      setError(
        "Enter a valid phone number (7 to 20 digits; may include +, spaces, hyphens or parentheses)."
      );
      return;
    }
    if (!editing) {
      if (password.length < 6) {
        setError("Temporary password must be at least 6 characters.");
        return;
      }
      if (password.length > 72) {
        setError("Temporary password cannot exceed 72 characters.");
        return;
      }
    } else if (password.length > 0) {
      if (password.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }
      if (password.length > 72) {
        setError("New password cannot exceed 72 characters.");
        return;
      }
    }

    setSaving(true);
    try {
      const saved = operator
        ? await apiFetch<OperatorAccount>(`/api/admin/operators/${operator.id}`, {
            method: "PATCH",
            body: JSON.stringify({
              name: trimmedName,
              email: trimmedEmail,
              phoneNumber: trimmedPhone,
              active,
              ...(password ? { password } : {}),
            }),
          })
        : await apiFetch<OperatorAccount>("/api/admin/operators", {
            method: "POST",
            body: JSON.stringify({
              name: trimmedName,
              email: trimmedEmail,
              phoneNumber: trimmedPhone,
              password,
            }),
          });

      toast.success(
        operator
          ? "Operator account updated successfully."
          : "Operator account created successfully."
      );
      onSaved(saved);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "We could not save the operator account. Please try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={operator ? "Edit operator" : "Add operator"}
      description={
        operator
          ? "Update contact details, reset the password or change account access."
          : "Create an Operator account with a temporary password they can use to sign in."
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
            <Label htmlFor="operator-name">Full name</Label>
            <Input
              id="operator-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Rahim Uddin"
              maxLength={80}
              autoComplete="off"
              className="h-10 bg-background/80 text-sm"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="operator-phone">Phone number</Label>
            <Input
              id="operator-phone"
              type="tel"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              placeholder="e.g. +8801712345678"
              maxLength={20}
              autoComplete="off"
              className="h-10 bg-background/80 text-sm"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="operator-email">Email address</Label>
          <Input
            id="operator-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="operator@ecosync.com"
            maxLength={254}
            autoComplete="off"
            className="h-10 bg-background/80 text-sm"
            required
          />
          <p className="text-xs text-muted-foreground">
            The operator uses this email and password to sign in to the Operator
            dashboard.
          </p>
        </div>

        <PasswordField
          id="operator-password"
          label={operator ? "New password (optional)" : "Temporary password"}
          value={password}
          onChange={setPassword}
          placeholder={
            operator ? "Leave blank to keep current password" : "At least 6 characters"
          }
          hint={
            operator
              ? "Leave blank to keep the current password. Setting a new password signs the operator out of all active sessions."
              : "Share this temporary password with the operator. They can sign in with it right away; it can be reset later from this page."
          }
          required={!operator}
        />

        {operator && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-secondary/40 p-4">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              <span className="block text-sm font-semibold">
                Active operator account
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                Deactivated operators cannot sign in and their active sessions
                are ended. Existing collection records are kept intact.
              </span>
            </span>
          </label>
        )}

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
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UserPlus className="size-4" />
            )}
            {saving
              ? "Saving..."
              : operator
                ? "Save changes"
                : "Create operator"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0">
        <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 truncate text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5">
      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="font-heading mt-1 text-lg font-bold tracking-tight">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function CardStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl bg-secondary/50 px-2.5 py-2">
      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold">{value}</p>
      {hint ? (
        <p className="text-[10px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function OperatorDetailModal({
  operatorId,
  onClose,
  onEdit,
}: {
  operatorId: string;
  onClose: () => void;
  onEdit: (operator: OperatorAccount) => void;
}) {
  const [detail, setDetail] = useState<OperatorDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = useCallback(
    () => apiFetch<OperatorDetail>(`/api/admin/operators/${operatorId}`),
    [operatorId]
  );

  useEffect(() => {
    let cancelled = false;
    fetchDetail()
      .then((data) => {
        if (cancelled) return;
        setDetail(data);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          getApiErrorMessage(
            err,
            "We could not load this operator right now."
          )
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchDetail]);

  const retry = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDetail();
      setDetail(data);
      setError(null);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "We could not load this operator right now.")
      );
    } finally {
      setLoading(false);
    }
  };

  const requests = detail?.assignedRequests ?? [];

  return (
    <AdminModal
      title={detail ? detail.name : "Operator details"}
      description={
        detail
          ? `${detail.email}${detail.phoneNumber ? ` · ${detail.phoneNumber}` : ""}`
          : "Account information, collection statistics and assigned requests."
      }
      onClose={onClose}
    >
      {loading && !detail ? (
        <div className="flex items-center justify-center rounded-2xl border border-border/70 bg-background/50 py-16">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : error && !detail ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2 text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void retry()}
            disabled={loading}
          >
            Try again
          </Button>
        </div>
      ) : detail ? (
        <div className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <OperatorStatusBadge active={detail.active} />
            <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              Operator
            </span>
            <span className="text-xs text-muted-foreground">
              Joined {formatDateTime(detail.createdAt)}
            </span>
            <span className="text-xs text-muted-foreground">
              Updated {formatDateTime(detail.updatedAt)}
            </span>
          </div>

          {!detail.active && detail.banReason && (
            <p className="rounded-xl border border-border/70 bg-secondary/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">
                Account status note:{" "}
              </span>
              {detail.banReason}
            </p>
          )}

          <dl className="grid gap-3 sm:grid-cols-2">
            <DetailRow
              icon={Mail}
              label="Email address"
              value={detail.email}
            />
            <DetailRow
              icon={Phone}
              label="Phone number"
              value={detail.phoneNumber ?? "Not provided"}
            />
          </dl>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              label="Total assigned"
              value={String(detail.stats.totalAssigned)}
              hint={`${detail.stats.activeAssignments} active`}
            />
            <StatTile
              label="Completed"
              value={String(detail.stats.completedCollections)}
              hint="Marked completed"
            />
            <StatTile
              label="Waste collected"
              value={formatWeight(detail.stats.totalCollectedWeightKg)}
              hint="Recorded actual weight"
            />
            <StatTile
              label="Final value"
              value={formatCurrency(detail.stats.totalFinalValue)}
              hint="Collected & paid requests"
            />
          </div>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-sm font-bold tracking-tight">
                Assigned collection requests ({requests.length})
              </h3>
              <span className="text-xs text-muted-foreground">
                {detail.hasCollectionRecords
                  ? "Has collection records · delete deactivates"
                  : "No collection records · safe to delete"}
              </span>
            </div>

            {requests.length === 0 ? (
              <p className="mt-2.5 rounded-2xl border border-dashed border-border bg-background/50 px-4 py-6 text-center text-sm text-muted-foreground">
                No collection requests have been assigned to this operator yet.
              </p>
            ) : (
              <ul className="mt-2.5 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70">
                {requests.map((request) => {
                  const fee = request.finalTotal ?? request.estimatedTotal;
                  return (
                    <li key={request.id}>
                      <Link
                        href={`/admin/requests/${request.id}`}
                        className="flex flex-col gap-2 px-3.5 py-3 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-heading text-sm font-bold tracking-wide">
                              {request.requestNumber}
                            </span>
                            <RequestStatusBadge status={request.status} />
                            <PaymentStatusBadge
                              status={request.paymentStatus}
                            />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {request.customer.name} · Pickup{" "}
                            {formatDateOnly(
                              request.scheduledDate ??
                                request.pickup.preferredDate
                            )}{" "}
                            · {request.pickup.areaName}, {request.pickup.city}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-sm font-bold text-primary">
                            {formatCurrency(fee)}
                          </span>
                          <ChevronRight className="size-4 text-muted-foreground" />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 px-4 text-sm"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              type="button"
              size="lg"
              className="h-10 px-4 text-sm"
              onClick={() => onEdit(detail)}
            >
              <Pencil className="size-4" />
              Edit operator
            </Button>
          </div>
        </div>
      ) : null}
    </AdminModal>
  );
}

export function OperatorsManager({
  initialFormOpen = false,
}: {
  initialFormOpen?: boolean;
}) {
  const [operators, setOperators] = useState<OperatorAccount[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(initialFormOpen);
  const [editing, setEditing] = useState<OperatorAccount | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const fetchOperators = useCallback(
    () => apiFetch<OperatorAccount[]>("/api/admin/operators"),
    []
  );

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchOperators();
      setOperators(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        getApiErrorMessage(err, "We could not load operators right now.")
      );
    } finally {
      setRefreshing(false);
    }
  }, [fetchOperators]);

  useEffect(() => {
    let cancelled = false;
    fetchOperators()
      .then((data) => {
        if (cancelled) return;
        setOperators(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          getApiErrorMessage(err, "We could not load operators right now.")
        );
      });
    return () => {
      cancelled = true;
    };
  }, [fetchOperators]);

  const openCreate = () => {
    setDetailId(null);
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (operator: OperatorAccount) => {
    setDetailId(null);
    setEditing(operator);
    setFormOpen(true);
  };

  const handleSaved = (saved: OperatorAccount) => {
    setOperators((current) => {
      if (!current) return [saved];
      const exists = current.some((item) => item.id === saved.id);
      return exists
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...current];
    });
    setFormOpen(false);
    setEditing(null);
  };

  const toggleActive = async (operator: OperatorAccount) => {
    setBusyId(operator.id);
    try {
      const updated = await apiFetch<OperatorAccount>(
        `/api/admin/operators/${operator.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ active: !operator.active }),
        }
      );
      setOperators(
        (current) =>
          current?.map((item) =>
            item.id === updated.id ? updated : item
          ) ?? null
      );
      toast.success(
        updated.active
          ? `${updated.name} can now sign in again.`
          : `${updated.name} has been deactivated.`
      );
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Could not update operator status.")
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (operator: OperatorAccount) => {
    const confirmed = window.confirm(
      operator.hasCollectionRecords
        ? `"${operator.name}" has existing collection records and cannot be deleted. Deactivate this operator account instead?`
        : `Delete the operator account for "${operator.name}" (${operator.email})? This removes their sign-in access and cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(operator.id);
    try {
      const result = await apiFetch<OperatorDeleteResult>(
        `/api/admin/operators/${operator.id}`,
        { method: "DELETE" }
      );

      if (result.action === "deactivated") {
        const updated = result.operator;
        setOperators(
          (current) =>
            current?.map((item) =>
              item.id === updated.id ? updated : item
            ) ?? null
        );
        toast.info(
          "This operator has existing collection records, so the account was deactivated instead of deleted."
        );
      } else {
        setOperators(
          (current) =>
            current?.filter((item) => item.id !== operator.id) ?? null
        );
        toast.success("Operator account deleted successfully.");
      }
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Could not delete the operator account.")
      );
    } finally {
      setBusyId(null);
    }
  };

  const filteredOperators = useMemo(() => {
    if (!operators) return null;
    const term = search.trim().toLowerCase();
    const filtered = operators.filter((operator) => {
      if (statusFilter === "active" && !operator.active) return false;
      if (statusFilter === "inactive" && operator.active) return false;
      if (!term) return true;
      return (
        operator.name.toLowerCase().includes(term) ||
        operator.email.toLowerCase().includes(term) ||
        (operator.phoneNumber ?? "").toLowerCase().includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === "name") {
        return (
          a.name.localeCompare(b.name) || a.email.localeCompare(b.email)
        );
      }
      if (sortOrder === "email") {
        return a.email.localeCompare(b.email);
      }
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sortOrder === "oldest" ? timeA - timeB : timeB - timeA;
    });
  }, [operators, search, statusFilter, sortOrder]);


  const totalOperatorPages = Math.max(Math.ceil((filteredOperators?.length ?? 0) / PAGE_SIZE), 1);
  const safeOperatorPage = Math.min(page, totalOperatorPages);
  const pagedOperators = filteredOperators?.slice((safeOperatorPage - 1) * PAGE_SIZE, safeOperatorPage * PAGE_SIZE) ?? null;

  const activeCount = operators?.filter((item) => item.active).length ?? 0;
  const inactiveCount = operators ? operators.length - activeCount : 0;
  const hasFilters = search.trim().length > 0 || statusFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Admin · Team
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Collection Operators
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Create Operator accounts, review their assigned collection requests
            and collection statistics, and control who can access the Operator
            dashboard. Only administrators can create operator accounts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-3.5 text-sm"
            onClick={() => void load()}
            disabled={refreshing}
            aria-label="Refresh operators"
          >
            <RefreshCw
              className={cn("size-4", refreshing && "animate-spin")}
            />
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-10 px-4 text-sm"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            Add operator
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {operators ? `${operators.length} total` : "Loading..."}
        </span>
        {operators && (
          <>
            <span>{activeCount} active</span>
            <span>{inactiveCount} inactive</span>
          </>
        )}
        <span>
          Operators with existing collection records are deactivated instead of
          deleted.
        </span>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="space-y-1.5">
            <label
              htmlFor="operator-search"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
            >
              <Search className="size-3.5" />
              Search operators
            </label>
            <Input
              id="operator-search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="Name, email or phone number"
              className="h-10 bg-background/80 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="operator-status-filter"
              className="text-xs font-medium text-muted-foreground"
            >
              Account status
            </label>
            <select
              id="operator-status-filter"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as StatusFilter);
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="all">All operators</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="operator-sort"
              className="text-xs font-medium text-muted-foreground"
            >
              Sort by
            </label>
            <select
              id="operator-sort"
              value={sortOrder}
              onChange={(event) => {
                setSortOrder(event.target.value as SortOrder);
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
              <option value="email">Email A–Z</option>
            </select>
          </div>
        </div>

        {operators && (
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <span>
              <span className="font-semibold text-foreground">
                {operators.length}
              </span>{" "}
              total operator{operators.length === 1 ? "" : "s"}
            </span>
            <span>
              <span className="font-semibold text-foreground">
                {activeCount}
              </span>{" "}
              active
            </span>
            <span>
              <span className="font-semibold text-foreground">
                {inactiveCount}
              </span>{" "}
              inactive
            </span>
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {filteredOperators?.length ?? 0}
              </span>{" "}
              {hasFilters ? "matching" : ""}
            </span>
          </div>
        )}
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
      ) : !operators ? (
        <div className="flex items-center justify-center rounded-3xl border border-border/70 bg-card py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : operators.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <UsersRound className="size-7" />
          </span>
          <h2 className="font-heading mt-4 text-lg font-bold">
            No operators yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Create the first Operator account so pickup requests can be assigned
            and collected.
          </p>
          <Button
            type="button"
            size="lg"
            className="mt-5 h-10 px-4 text-sm"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            Add operator
          </Button>
        </div>
      ) : !filteredOperators || filteredOperators.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Search className="size-6" />
          </span>
          <h2 className="font-heading mt-4 text-lg font-bold">
            No operators match your filters
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Try a different search term or clear the filters to see all
            operators.
          </p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-5 h-10 px-4 text-sm"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setPage(1);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {(pagedOperators ?? []).map((operator) => {
            const busy = busyId === operator.id;
            const recordCount = operator.stats.totalAssigned;
            return (
              <article
                key={operator.id}
                className={cn(
                  "flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs",
                  !operator.active && "bg-card/70"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-sm font-bold text-primary">
                      {initialsOf(operator.name)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-heading truncate text-base font-bold">
                        {operator.name}
                      </h2>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail className="size-3.5 shrink-0" />
                        <span className="truncate">{operator.email}</span>
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Phone className="size-3.5 shrink-0" />
                        {operator.phoneNumber ?? "No phone number"}
                      </p>
                    </div>
                  </div>
                  <OperatorStatusBadge active={operator.active} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <CardStat
                    label="Assigned"
                    value={String(operator.stats.totalAssigned)}
                    hint={`${operator.stats.activeAssignments} active`}
                  />
                  <CardStat
                    label="Completed"
                    value={String(operator.stats.completedCollections)}
                  />
                  <CardStat
                    label="Collected"
                    value={formatWeight(operator.stats.totalCollectedWeightKg)}
                  />
                  <CardStat
                    label="Final value"
                    value={formatCurrency(operator.stats.totalFinalValue)}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>Added {formatDateOnly(operator.createdAt)}</span>
                  <span>
                    {operator.hasCollectionRecords
                      ? `${recordCount} collection record${recordCount === 1 ? "" : "s"} · delete deactivates`
                      : "No collection records · safe to delete"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                  <button
                    type="button"
                    onClick={() => setDetailId(operator.id)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "h-8 px-3"
                    )}
                  >
                    <Eye className="size-3.5" />
                    View details
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(operator)}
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
                    onClick={() => void toggleActive(operator)}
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
                    {operator.active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(operator)}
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
          {(filteredOperators?.length ?? 0) > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3 sm:px-5">
              <p className="text-xs text-muted-foreground">
                Showing {(safeOperatorPage - 1) * PAGE_SIZE + 1}-{Math.min(safeOperatorPage * PAGE_SIZE, filteredOperators?.length ?? 0)} of {filteredOperators?.length ?? 0}
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8" disabled={safeOperatorPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <span className="text-xs text-muted-foreground">Page {safeOperatorPage} / {totalOperatorPages}</span>
                <Button variant="outline" size="sm" className="h-8" disabled={safeOperatorPage >= totalOperatorPages} onClick={() => setPage((p) => Math.min(totalOperatorPages, p + 1))}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}

      {formOpen && (
        <OperatorFormModal
          operator={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
        />
      )}

      {detailId && (
        <OperatorDetailModal
          operatorId={detailId}
          onClose={() => setDetailId(null)}
          onEdit={(operator) => openEdit(operator)}
        />
      )}
    </div>
  );
}
