import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { ConnectionStatus } from "./connection-status";

/** Read-only probe; this does not upload files, create rows, or redeem review codes. */
export async function checkSupabaseConnection(): Promise<ConnectionStatus> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return {
    state: "not-configured",
    message: "Supabase is not connected. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the server environment, then restart or redeploy.",
  };
  const checkedAt = new Date().toISOString();
  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(8000) }) },
    });
    const tables = ["gallery_items", "videos", "reviews", "app_entries", "review_invitations"];
    const checks = await Promise.all([
      ...tables.map(async name => {
        try {
          const { error } = await sb.from(name).select("id").limit(1);
          return { name, ok: !error };
        } catch { return { name, ok: false }; }
      }),
      (async () => {
        try {
          const { data, error } = await sb.storage.getBucket("gallery");
          return { name: "Public gallery storage", ok: !error && data?.public === true };
        } catch { return { name: "Public gallery storage", ok: false }; }
      })(),
    ]);
    const ok = checks.every(check => check.ok);
    return {
      state: ok ? "connected" : "error", checkedAt, checks,
      message: ok
        ? "Connected. All five database tables and the public gallery bucket responded successfully. Test an upload and a review invitation to verify saving end to end."
        : "Connection check failed. Check the project URL and server key, ensure the project is active, and run schema.sql followed by managed-content.sql. Failed checks are listed below.",
    };
  } catch {
    return { state: "error", checkedAt, message: "Supabase could not be reached. Check the URL, server key, network access and whether the project is paused." };
  }
}
