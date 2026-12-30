"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error]", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f7fbf8", color: "#17311f" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
          <div style={{ maxWidth: 480, width: "100%", background: "#fff", border: "1px solid #dbe7de", borderRadius: 16, padding: 32, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: "0.18em", color: "#b91c1c", textTransform: "uppercase" }}>500 — Something went wrong</p>
            <h1 style={{ margin: "12px 0 0", fontSize: 30, lineHeight: 1.15 }}>EcoSync ran into a problem</h1>
            <p style={{ margin: "14px 0 0", color: "#4b6355", lineHeight: 1.6 }}>
              An unexpected error occurred. Please try again. If it keeps happening, return to the home page.
            </p>
            {error?.digest ? <p style={{ marginTop: 10, fontSize: 12, color: "#6b7f74" }}>Error reference: {error.digest}</p> : null}
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
              <button onClick={reset} style={{ height: 44, padding: "0 18px", borderRadius: 10, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Try again
              </button>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- global-error renders outside the normal app tree */}
              <a href="/" style={{ height: 44, padding: "0 18px", borderRadius: 10, border: "1px solid #dbe7de", background: "#fff", color: "#17311f", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
                Back to home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
