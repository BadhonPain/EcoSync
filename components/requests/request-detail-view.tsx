import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  Clock,
  CreditCard,
  Leaf,
  MapPin,
  NotebookPen,
  Phone,
  Recycle,
  Scale,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/requests/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatWeight,
  REQUEST_STATUS_META,
  type CollectionRequest,
} from "@/lib/requests";
import { cn } from "@/lib/utils";

function DetailCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  icon: typeof MapPin;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6",
        className
      )}
    >
      <h2 className="flex items-center gap-2 font-heading text-base font-bold tracking-tight">
        <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

export function RequestDetailView({
  request,
  backHref,
  backLabel,
  showCustomer = false,
  actions,
  footerNote,
}: {
  request: CollectionRequest;
  backHref: string;
  backLabel: string;
  showCustomer?: boolean;
  actions?: ReactNode;
  footerNote?: ReactNode;
}) {
  const statusMeta = REQUEST_STATUS_META[request.status];
  const history =
    request.statusHistory.length > 0
      ? [...request.statusHistory].sort(
          (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
        )
      : [
          {
            status: request.status,
            at: request.createdAt,
            note: null as string | null,
          },
        ];

  const scheduledLabel = request.scheduledDate
    ? `${formatDateOnly(request.scheduledDate)} · ${
        request.scheduledTimeSlot ?? "Time slot TBD"
      }`
    : "Not scheduled yet";

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "-ml-2 h-8 px-2 text-sm text-muted-foreground"
        )}
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </Link>

      <header className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xs">
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-lime-400 to-teal-500" />
        <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Collection request
            </p>
            <h1 className="font-heading mt-1.5 text-2xl font-bold tracking-wide sm:text-3xl">
              {request.requestNumber}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RequestStatusBadge status={request.status} />
              <PaymentStatusBadge status={request.paymentStatus} />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Requested on {formatDateTime(request.createdAt)} · Last updated{" "}
              {formatDateTime(request.updatedAt)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {statusMeta.description}
            </p>
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      </header>

      {footerNote}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          <DetailCard title="Waste & weights" icon={Recycle}>
            <ul className="space-y-4">
              {request.items.map((item) => {
                const estimatedLine =
                  item.estimatedWeightKg * item.pricePerKg;
                const actualLine =
                  item.actualWeightKg !== null
                    ? item.actualWeightKg * item.pricePerKg
                    : null;
                return (
                  <li
                    key={item.categoryId}
                    className="rounded-2xl border border-border/70 bg-background/50 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div
                          role="img"
                          aria-label={`${item.name} image`}
                          className="size-12 shrink-0 rounded-xl border border-border/60 bg-secondary bg-cover bg-center"
                          style={{
                            backgroundImage: `url("${item.image.replace(/"/g, "%22")}")`,
                          }}
                        />
                        <div className="min-w-0">
                          <h3 className="font-heading text-sm font-bold">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              {item.description}
                            </p>
                          )}
                          {item.imageUrl && (
                            <a
                              href={item.imageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
                            >
                              View waste image
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                          Saved unit price
                        </p>
                        <p className="mt-0.5 text-sm font-semibold">
                          {formatCurrency(item.pricePerKg)}/kg
                        </p>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-3 sm:grid-cols-4">
                      <InfoRow label="Estimated weight">
                        {formatWeight(item.estimatedWeightKg)}
                      </InfoRow>
                      <InfoRow label="Actual collected weight">
                        {item.actualWeightKg === null ? (
                          <span className="text-muted-foreground">
                            Pending collection
                          </span>
                        ) : (
                          formatWeight(item.actualWeightKg)
                        )}
                      </InfoRow>
                      <InfoRow label="Estimated line fee">
                        {formatCurrency(estimatedLine)}
                      </InfoRow>
                      <InfoRow label="Actual line fee">
                        {actualLine === null ? (
                          <span className="text-muted-foreground">
                            Pending collection
                          </span>
                        ) : (
                          formatCurrency(actualLine)
                        )}
                      </InfoRow>
                    </dl>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <Scale className="mt-0.5 size-3.5 shrink-0 text-primary" />
              Estimated weights are used for initial planning and pricing only.
              Actual collected weights are recorded by the operator and used to
              calculate the final fee with the saved unit prices above.
            </p>
          </DetailCard>

          <DetailCard title="Pickup information" icon={MapPin}>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <InfoRow label="Pickup address">
                  {request.pickup.address}
                </InfoRow>
              </div>
              <InfoRow label="City / service area">
                {request.pickup.areaName}, {request.pickup.city}
              </InfoRow>
              <InfoRow label="Preferred pickup date">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-primary" />
                  {formatDateOnly(request.pickup.preferredDate)}
                </span>
              </InfoRow>
              <InfoRow label="Preferred time slot">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-primary" />
                  {request.pickup.preferredTimeSlot}
                </span>
              </InfoRow>
              <InfoRow label="Scheduled pickup date">
                {scheduledLabel}
              </InfoRow>
              {request.pickup.instructions && (
                <div className="sm:col-span-2">
                  <InfoRow label="Additional instructions">
                    {request.pickup.instructions}
                  </InfoRow>
                </div>
              )}
            </dl>
          </DetailCard>

          <DetailCard title="Collection & recycling" icon={Leaf}>
            <dl className="grid gap-4 sm:grid-cols-2">
              <InfoRow label="Collection date">
                {request.collectedAt ? (
                  formatDateTime(request.collectedAt)
                ) : (
                  <span className="text-muted-foreground">
                    Not collected yet
                  </span>
                )}
              </InfoRow>
              <InfoRow label="Collection notes">
                {request.collectionNotes ? (
                  request.collectionNotes
                ) : (
                  <span className="text-muted-foreground">
                    No collection notes recorded yet
                  </span>
                )}
              </InfoRow>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  Recycling summary
                </dt>
                <dd className="mt-1.5 text-sm">
                  {request.recyclingSummary ? (
                    <pre className="overflow-x-auto rounded-xl border border-border/70 bg-background/60 p-3 text-xs leading-relaxed whitespace-pre-wrap">
                      {JSON.stringify(request.recyclingSummary, null, 2)}
                    </pre>
                  ) : (
                    <span className="text-muted-foreground">
                      Not recorded yet — recycling details appear here after
                      your waste is processed.
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </DetailCard>
        </div>

        <div className="space-y-6">
          <DetailCard title="Status timeline" icon={Clock}>
            <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-border">
              {history.map((entry, index) => {
                const meta = REQUEST_STATUS_META[entry.status];
                const isLatest = index === history.length - 1;
                return (
                  <li key={`${entry.status}-${entry.at}-${index}`} className="relative pl-7">
                    <span
                      className={cn(
                        "absolute top-1 left-0 flex size-4 items-center justify-center rounded-full border-2 border-card",
                        meta?.dot ?? "bg-muted-foreground",
                        isLatest && "ring-4 ring-primary/10"
                      )}
                    />
                    <p className="text-sm font-semibold">
                      {meta?.label ?? entry.status}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(entry.at)}
                    </p>
                    {entry.note && (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {entry.note}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </DetailCard>

          <DetailCard title="Fees & payment" icon={CircleDollarSign}>
            <dl className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-sm text-muted-foreground">
                  Estimated collection fee
                </dt>
                <dd className="text-sm font-bold">
                  {formatCurrency(request.estimatedTotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-sm text-muted-foreground">
                  Final collection fee
                </dt>
                <dd className="text-sm font-bold">
                  {request.finalTotal === null ? (
                    <span className="font-medium text-muted-foreground">
                      Pending collection
                    </span>
                  ) : (
                    formatCurrency(request.finalTotal)
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CreditCard className="size-3.5" />
                  Payment status
                </dt>
                <dd>
                  <PaymentStatusBadge status={request.paymentStatus} />
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              The final fee is calculated on the backend from actual collected
              weights and the saved per-kg unit prices at the time of request.
            </p>
          </DetailCard>

          {showCustomer && (
            <DetailCard title="Customer" icon={UserRound}>
              <dl className="space-y-3">
                <InfoRow label="Name">{request.customer.name}</InfoRow>
                <InfoRow label="Email">{request.customer.email}</InfoRow>
                <InfoRow label="Phone">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 text-primary" />
                    {request.customer.phoneNumber || "Not provided"}
                  </span>
                </InfoRow>
              </dl>
            </DetailCard>
          )}

          <DetailCard title="Assigned operator" icon={Truck}>
            {request.operator ? (
              <dl className="space-y-3">
                <InfoRow label="Operator">{request.operator.name}</InfoRow>
                <InfoRow label="Email">{request.operator.email}</InfoRow>
                <InfoRow label="Phone">
                  {request.operator.phoneNumber || "Not provided"}
                </InfoRow>
                <InfoRow label="Assigned at">
                  {formatDateTime(request.operator.assignedAt)}
                </InfoRow>
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">
                No operator has been assigned yet. You will see their contact
                details here once an admin assigns your pickup.
              </p>
            )}
          </DetailCard>

          {request.status === "CANCELLED" && (
            <DetailCard title="Cancellation" icon={NotebookPen}>
              <dl className="space-y-3">
                <InfoRow label="Cancelled at">
                  {formatDateTime(request.cancelledAt)}
                </InfoRow>
                <InfoRow label="Reason">
                  {request.cancellationReason || "No reason provided"}
                </InfoRow>
              </dl>
            </DetailCard>
          )}

          {request.status === "REJECTED" && (
            <DetailCard title="Rejection" icon={XCircle}>
              <dl className="space-y-3">
                <InfoRow label="Rejected at">
                  {formatDateTime(request.rejectedAt)}
                </InfoRow>
                <InfoRow label="Reason">
                  {request.rejectionReason || "No reason provided"}
                </InfoRow>
              </dl>
            </DetailCard>
          )}
        </div>
      </div>
    </div>
  );
}
