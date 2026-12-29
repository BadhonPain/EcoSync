"use client";

import { useEffect, useState } from "react";
import { Loader2, Receipt } from "lucide-react";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/requests/status-badge";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDateTime, type CollectionRequest } from "@/lib/requests";

export function CustomerPaymentHistory() {
  const [requests, setRequests] = useState<CollectionRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<CollectionRequest[]>("/api/customer/requests")
      .then((data) => {
        if (cancelled) return;
        setRequests(data.filter((r) => r.finalTotal !== null || r.paymentStatus !== "UNPAID" || r.status === "AWAITING_PAYMENT"));
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(getApiErrorMessage(err, "Could not load payment history."));
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="mt-8 rounded-3xl border border-border/70 bg-card p-6 shadow-xs sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Receipt className="size-5" /></span>
        <div>
          <h2 className="font-heading text-xl font-bold">Payment history</h2>
          <p className="text-sm text-muted-foreground">Your collection fees and payment statuses.</p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>
      ) : !requests ? (
        <div className="mt-6 flex justify-center py-6"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
      ) : requests.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No payment records yet. Payments will appear here after collection.</p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border/70 text-left text-xs text-muted-foreground uppercase tracking-wide">
                <th className="py-2 pr-3 font-medium">Request</th>
                <th className="py-2 pr-3 font-medium">Date</th>
                <th className="py-2 pr-3 font-medium">Request status</th>
                <th className="py-2 pr-3 font-medium">Payment</th>
                <th className="py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3 pr-3 font-medium">{r.requestNumber}</td>
                  <td className="py-3 pr-3 text-muted-foreground">{formatDateTime(r.updatedAt)}</td>
                  <td className="py-3 pr-3"><RequestStatusBadge status={r.status} /></td>
                  <td className="py-3 pr-3"><PaymentStatusBadge status={r.paymentStatus} /></td>
                  <td className="py-3 text-right font-semibold">{formatCurrency(r.finalTotal ?? r.estimatedTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
