export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const CANCELLABLE_REQUEST_STATUSES: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

export const REJECTABLE_REQUEST_STATUSES: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

export const REASSIGNABLE_REQUEST_STATUSES: RequestStatus[] = [
  "APPROVED",
  "SCHEDULED",
];

export const DELETABLE_REQUEST_STATUSES: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "REJECTED",
  "CANCELLED",
];

export const PICKUP_TIME_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
] as const;

export const MAX_REQUEST_ITEMS = 20;

export type RequestItem = {
  categoryId: string;
  name: string;
  image: string;
  pricePerKg: number;
  estimatedWeightKg: number;
  description: string;
  imageUrl: string | null;
  actualWeightKg: number | null;
};

export type RequestCustomer = {
  userId: string;
  name: string;
  email: string;
  phoneNumber: string | null;
};

export type RequestPickup = {
  address: string;
  areaId: string;
  areaName: string;
  city: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions: string;
};

export type RequestOperator = {
  operatorId: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  assignedAt: string | null;
};

export type RequestStatusHistoryEntry = {
  status: RequestStatus;
  at: string;
  note: string | null;
};

export type CollectionRequest = {
  id: string;
  requestNumber: string;
  customer: RequestCustomer;
  items: RequestItem[];
  pickup: RequestPickup;
  estimatedTotal: number;
  finalTotal: number | null;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  scheduledDate: string | null;
  scheduledTimeSlot: string | null;
  operator: RequestOperator | null;
  statusHistory: RequestStatusHistoryEntry[];
  cancelledAt: string | null;
  cancellationReason: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  collectedAt: string | null;
  collectionNotes: string | null;
  recyclingSummary: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export type CustomerOverviewStats = {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollectedKg: number;
  totalAmountPaid: number;
};

export type CustomerOverview = {
  role: "customer";
  message?: string;
  user: {
    id: string;
    name: string;
    email: string;
    phoneNumber?: string | null;
  };
  stats: CustomerOverviewStats;
  statusCounts: Record<RequestStatus, number>;
  recentRequests: CollectionRequest[];
  generatedAt: string;
};

export const REQUEST_STATUS_META: Record<
  RequestStatus,
  { label: string; description: string; badge: string; dot: string }
> = {
  REQUESTED: {
    label: "Requested",
    description: "Request submitted and waiting for admin review.",
    badge: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  APPROVED: {
    label: "Approved",
    description: "Your request has been approved. An operator will be assigned.",
    badge: "bg-sky-500/15 text-sky-800 dark:text-sky-200",
    dot: "bg-sky-500",
  },
  SCHEDULED: {
    label: "Scheduled",
    description: "A pickup date and time slot have been confirmed.",
    badge: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-200",
    dot: "bg-indigo-500",
  },
  COLLECTED: {
    label: "Collected",
    description: "Waste has been collected and actual weights were recorded.",
    badge: "bg-teal-500/15 text-teal-800 dark:text-teal-200",
    dot: "bg-teal-500",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    description: "The final collection fee is ready for payment.",
    badge: "bg-orange-500/15 text-orange-800 dark:text-orange-200",
    dot: "bg-orange-500",
  },
  PAID: {
    label: "Paid",
    description: "Payment received. Recycling processing is next.",
    badge: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
  COMPLETED: {
    label: "Completed",
    description: "Collection, payment and recycling processing are complete.",
    badge: "bg-green-600/15 text-green-800 dark:text-green-200",
    dot: "bg-green-600",
  },
  REJECTED: {
    label: "Rejected",
    description: "An admin rejected this collection request. See the rejection reason for details.",
    badge: "bg-rose-500/15 text-rose-800 dark:text-rose-200",
    dot: "bg-rose-500",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "This collection request was cancelled.",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
};

const RECORD_REQUEST_STATUSES: RequestStatus[] = [
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

/**
 * Mirrors the backend guard: requests with recorded collection data or any
 * payment activity must never be deleted.
 */
export function requestHasRecords(request: CollectionRequest): boolean {
  if (RECORD_REQUEST_STATUSES.includes(request.status)) return true;
  if (request.collectedAt) return true;
  if (request.finalTotal !== null) return true;
  if (request.paymentStatus !== "UNPAID") return true;
  return request.items.some((item) => item.actualWeightKg !== null);
}

export function isRequestDeletable(request: CollectionRequest): boolean {
  return (
    DELETABLE_REQUEST_STATUSES.includes(request.status) &&
    !requestHasRecords(request)
  );
}

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badge: string; dot: string }
> = {
  UNPAID: {
    label: "Unpaid",
    badge: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  PENDING: {
    label: "Pending",
    badge: "bg-sky-500/15 text-sky-800 dark:text-sky-200",
    dot: "bg-sky-500",
  },
  PAID: {
    label: "Paid",
    badge: "bg-primary/12 text-primary",
    dot: "bg-primary",
  },
  FAILED: {
    label: "Failed",
    badge: "bg-rose-500/15 text-rose-800 dark:text-rose-200",
    dot: "bg-rose-500",
  },
  REFUNDED: {
    label: "Refunded",
    badge: "bg-violet-500/15 text-violet-800 dark:text-violet-200",
    dot: "bg-violet-500",
  },
};

export function formatCurrency(value: number | null | undefined) {
  const amount = Number.isFinite(value ?? NaN) ? (value as number) : 0;
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatWeight(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return `${Number(value.toFixed(2))} kg`;
}

export function formatDateOnly(value: string | null | undefined) {
  if (!value) return "—";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : value.slice(0, 10);
  const [year, month, day] = dateOnly.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function todayDateInput() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
