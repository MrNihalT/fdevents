"use client";
import { useState, useTransition } from "react";
import type { ConnectionStatus } from "@/lib/content/connection-status";
import { testConnectionAction } from "./connection-actions";

const labels = { "not-configured": "Not configured · local storage", unverified: "Configured · test needed", connected: "Connected to Supabase", error: "Connection failed" };
export function ConnectionPanel({ configured }: { configured: boolean }) {
  const [status, setStatus] = useState<ConnectionStatus>({
    state: configured ? "unverified" : "not-configured",
    message: configured
      ? "Server credentials are present. Run the live test to verify database access and image storage."
      : "This site is using local files. Add NEXT_PUBLIC_SUPABASE_URL and the server-only SUPABASE_SERVICE_ROLE_KEY, then restart or redeploy. Local files do not persist on Vercel.",
  });
  const [pending, startTransition] = useTransition();
  return (
    <section aria-labelledby="connection-heading" className="card-retro p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="tag">Backend connection</p>
          <h2 id="connection-heading" className="mt-3 flex items-center gap-3 text-xl font-semibold tracking-tight">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${status.state === "connected" ? "bg-green-600" : status.state === "error" ? "bg-red-600" : "bg-amber-500"}`} />
            {labels[status.state]}
          </h2>
        </div>
        <button type="button" disabled={pending} className="btn btn-outline disabled:opacity-50" onClick={() => startTransition(async () => {
          try { setStatus(await testConnectionAction()); }
          catch { setStatus({ state: "error", message: "The connection test could not finish. Refresh the page and sign in again." }); }
        })}>{pending ? "Testing connection…" : "Test Supabase connection"}</button>
      </div>
      <div role="status" aria-live="polite">
        <p className="mt-4 max-w-3xl text-sm text-muted">{status.message}</p>
        {status.checks && <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">{status.checks.map(check => <li key={check.name} className={check.ok ? "text-green-800" : "text-red-700"}>{check.ok ? "✓" : "✕"} {check.name}</li>)}</ul>}
        {status.checkedAt && <p className="mt-4 text-xs text-muted">Last checked: {new Date(status.checkedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>}
      </div>
      <p className="mt-5 text-xs text-muted">This checks read access only and never displays credentials. After a successful test, verify an upload and the invite → submit → approve review flow.</p>
    </section>
  );
}
