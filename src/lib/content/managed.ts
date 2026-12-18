import "server-only";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { services as defaults } from "@/data/services";
import { usingSupabase } from "./index";
import type {
  Entry,
  Promotion,
  ManagedService,
  Reel,
  GuestReview,
  Invitation,
} from "./managed-types";

export const MANAGED_TAG = "managed-content";
const file = path.join(process.cwd(), "content", "managed.json");
type Store = { entries: Entry[]; invitations: Invitation[] };
let queue: Promise<unknown> = Promise.resolve();
function sb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}
async function read(): Promise<Store> {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT")
      return { entries: [], invitations: [] };
    throw e;
  }
}
async function mutate<T>(fn: (store: Store) => T): Promise<T> {
  if (process.env.VERCEL)
    throw new Error(
      "Connect Supabase before saving content on Vercel. Local files are available for development only.",
    );
  const task = queue.then(async () => {
    const store = await read();
    const result = fn(store);
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(store, null, 2));
    await rename(tmp, file);
    return result;
  });
  queue = task.catch(() => {});
  return task;
}
export async function listEntries(kind?: Entry["kind"]): Promise<Entry[]> {
  if (!usingSupabase) {
    const s = await read();
    return s.entries.filter((e) => !kind || e.kind === kind);
  }
  let query = sb()
    .from("app_entries")
    .select("*")
    .order("created_at", { ascending: false });
  if (kind) query = query.eq("kind", kind);
  const { data, error } = await query;
  if (error)
    throw new Error(
      `Content database: ${error.message}. Run supabase/managed-content.sql.`,
    );
  return data as Entry[];
}
export async function saveEntry(
  kind: Entry["kind"],
  payload: Entry["payload"],
) {
  const entry: Entry = {
    id: payload.id,
    kind,
    payload,
    created_at: new Date().toISOString(),
  };
  if (!usingSupabase)
    return mutate((s) => {
      s.entries = [entry, ...s.entries.filter((e) => e.id !== entry.id)];
    });
  const { error } = await sb().from("app_entries").upsert(entry);
  if (error) throw error;
}
export async function deleteEntry(id: string) {
  if (!usingSupabase)
    return mutate((s) => {
      s.entries = s.entries.filter((e) => e.id !== id);
    });
  const { error } = await sb().from("app_entries").delete().eq("id", id);
  if (error) throw error;
}
export async function getManagedContent() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
  cacheTag(MANAGED_TAG);
  const entries = await listEntries();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const activePromotion =
    entries
      .filter((e) => e.kind === "promotion")
      .map((e) => e.payload as Promotion)
      .find((p) => promotionIsActive(p, today)) ?? null;
  return {
    activePromotion,
    promotions: entries
      .filter((e) => e.kind === "promotion")
      .map((e) => e.payload as Promotion),
    services: entries
      .filter((e) => e.kind === "service")
      .map((e) => e.payload as ManagedService),
    reels: entries
      .filter((e) => e.kind === "reel")
      .map((e) => e.payload as Reel),
    reviews: entries
      .filter((e) => e.kind === "guest-review")
      .map((e) => e.payload as GuestReview)
      .filter((r) => r.status === "approved"),
  };
}
export async function getAllServices() {
  const { services } = await getManagedContent();
  return [...defaults, ...services];
}
export function promotionIsActive(p: Promotion, today: string) {
  return (
    p.enabled &&
    (!p.startsOn || p.startsOn <= today) &&
    (!p.endsOn || p.endsOn >= today)
  );
}
export async function getInvitations() {
  if (!usingSupabase)
    return (await read()).invitations.map((i) => ({
      ...i,
      expired: Date.parse(i.expiresAt) < Date.now(),
    }));
  const { data, error } = await sb()
    .from("review_invitations")
    .select("*")
    .order("expires_at", { ascending: false });
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    event: r.event,
    codeHash: r.code_hash,
    expiresAt: r.expires_at,
    usedAt: r.used_at,
    revoked: r.revoked,
    expired: Date.parse(r.expires_at) < Date.now(),
  })) as (Invitation & { expired: boolean })[];
}
export async function createInvitation(name: string, event: string) {
  const code = randomBytes(12)
    .toString("hex")
    .toUpperCase()
    .match(/.{1,4}/g)!
    .join("-");
  const invite: Invitation = {
    id: randomUUID(),
    name,
    event,
    codeHash: hashCode(code),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
  };
  if (!usingSupabase)
    await mutate((s) => {
      s.invitations.unshift(invite);
    });
  else {
    const { error } = await sb()
      .from("review_invitations")
      .insert({
        id: invite.id,
        name,
        event,
        code_hash: invite.codeHash,
        expires_at: invite.expiresAt,
      });
    if (error) throw error;
  }
  return code;
}
export function hashCode(code: string) {
  return createHash("sha256")
    .update(code.replace(/[-\s]/g, "").toUpperCase())
    .digest("hex");
}
export async function revokeInvitation(id: string) {
  if (!usingSupabase)
    return mutate((s) => {
      const i = s.invitations.find((i) => i.id === id);
      if (i) i.revoked = true;
    });
  const { error } = await sb()
    .from("review_invitations")
    .update({ revoked: true })
    .eq("id", id);
  if (error) throw error;
}
export async function submitInvitedReview(
  code: string,
  rating: number,
  quote: string,
) {
  // Validate at the data boundary as well as in the public Server Action.
  if (!/^[A-Fa-f0-9]{24}$/.test(code.replace(/[-\s]/g, "")) ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      quote.trim().length < 10 || quote.length > 2000) {
    throw new Error("Invalid review submission.");
  }
  const codeHash = hashCode(code);
  if (usingSupabase) {
    const { error } = await sb().rpc("submit_invited_review", {
      p_code_hash: codeHash,
      p_rating: rating,
      p_quote: quote,
    });
    if (error)
      throw new Error(
        "This code is invalid, expired or already used. Ask FD Events for a new invitation.",
      );
    return;
  }
  await mutate((s) => {
    const i = s.invitations.find(
      (i) =>
        i.codeHash === codeHash &&
        !i.usedAt &&
        !i.revoked &&
        Date.parse(i.expiresAt) > Date.now(),
    );
    if (!i)
      throw new Error(
        "This code is invalid, expired or already used. Ask FD Events for a new invitation.",
      );
    i.usedAt = new Date().toISOString();
    const review: GuestReview = {
      id: i.id,
      name: i.name,
      event: i.event,
      rating,
      quote,
      status: "pending",
      createdAt: i.usedAt,
    };
    s.entries.unshift({
      id: review.id,
      kind: "guest-review",
      payload: review,
      created_at: i.usedAt,
    });
  });
}
