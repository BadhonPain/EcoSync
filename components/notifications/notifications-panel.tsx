"use client";

import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/requests";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string;
  requestId: string | null;
  requestNumber: string | null;
  readAt: string | null;
  createdAt: string | null;
};

type NotificationsResponse = { unreadCount: number; notifications: NotificationItem[] };

export function NotificationsPanel() {
  const [data, setData] = useState<NotificationsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => apiFetch<NotificationsResponse>("/api/notifications"), []);
  useEffect(() => { let c=false; load().then(d=>{ if(!c){setData(d); setError(null);} }).catch(e=>{ if(!c) setError(getApiErrorMessage(e,"Could not load notifications.")); }); return ()=>{c=true;}; }, [load]);

  const markAllRead = async () => {
    setBusy(true);
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setData((prev) => prev ? { ...prev, unreadCount: 0, notifications: prev.notifications.map(n => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })) } : prev);
    } catch (e) {
      setError(getApiErrorMessage(e, "Could not mark notifications as read."));
    } finally { setBusy(false); }
  };

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Bell className="size-4 text-primary" />{data ? `${data.unreadCount} unread` : "Loading..."}</div>
        <Button type="button" variant="outline" size="sm" onClick={() => void markAllRead()} disabled={busy || !data || data.unreadCount===0}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <CheckCheck className="size-4" />}Mark all read
        </Button>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {!data ? (
        <div className="mt-6 flex justify-center py-8"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
      ) : data.notifications.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No notifications yet.</p>
      ) : (
        <ul className="mt-5 divide-y divide-border/70">
          {data.notifications.map((n) => (
            <li key={n.id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{n.title} {!n.readAt && <span className="ml-2 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">New</span>}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</p>
                </div>
                {n.requestNumber && <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">{n.requestNumber}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
