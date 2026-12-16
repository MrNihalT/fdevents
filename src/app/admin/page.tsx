import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Ornament } from "@/components/ornament";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { content, usingSupabase } from "@/lib/content";
import { listEntries, getInvitations } from "@/lib/content/managed";
import type {
  Promotion,
  ManagedService,
  GuestReview,
  Reel,
} from "@/lib/content/managed-types";
import {
  PromotionForm,
  ServiceForm,
  ReelForm,
  InvitationForm,
  AdminActionButton,
} from "./managed-forms";
import {
  approveReviewAction,
  removeEntryAction,
  revokeInvitationAction,
  togglePromotionAction,
} from "./managed-actions";
import { ConnectionPanel } from "./connection-panel";
import { galleryCategories } from "@/lib/content/types";
import {
  deletePhotoAction,
  deleteReviewAction,
  deleteVideoAction,
  logoutAction,
} from "./actions";
import {
  AddPhotoForm,
  AddReviewForm,
  AddVideoForm,
  DeleteButton,
  LoginForm,
} from "./forms";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-36 sm:px-8">
      <header className="mb-12 text-center">
        <p className="tag">Dashboard</p>
        <h1 className="display mt-4 text-5xl">
          Your celebrations. <em>Your dashboard.</em>
        </h1>
        <Ornament className="mt-6" />
      </header>
      <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
        <AdminContent />
      </Suspense>
    </section>
  );
}

async function AdminContent() {
  if (!adminConfigured()) {
    return (
      <p className="card-retro mx-auto max-w-lg p-8 text-center text-muted">
        Admin is disabled. Set <code className="text-wine">ADMIN_PASSWORD</code>{" "}
        in <code>.env.local</code> and restart the server.
      </p>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;

  const results = await Promise.allSettled([
    content.listGallery(),
    content.listVideos(),
    content.listReviews(),
    listEntries(),
    getInvitations(),
  ]);
  const photos = results[0].status === "fulfilled" ? results[0].value : [];
  const videos = results[1].status === "fulfilled" ? results[1].value : [];
  const reviews = results[2].status === "fulfilled" ? results[2].value : [];
  const entries = results[3].status === "fulfilled" ? results[3].value : [];
  const invitations = results[4].status === "fulfilled" ? results[4].value : [];
  const readFailed = results.some(result => result.status === "rejected");

  return (
    <div className="space-y-16">
      <ConnectionPanel configured={usingSupabase} />
      {readFailed && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">Some content could not be loaded. This does not mean it was deleted. Test the Supabase connection above before changing content.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4 text-sm text-muted">
        <span>
          Storage:{" "}
          <strong className="text-ink">
            {usingSupabase ? "Supabase configured (see live test above)" : "Local files (content/)"}
          </strong>{" "}
          · {photos.length} photos · {videos.length} films · {reviews.length}{" "}
          reviews
        </span>
        <form action={logoutAction}>
          <button className="btn btn-outline px-5! py-2.5!">Sign out</button>
        </form>
      </div>

      <nav aria-label="Dashboard sections" className="flex flex-wrap gap-3">
        {[
          ["spotlights", "Seasonal spotlights"],
          ["new-services", "Services"],
          ["customer-reviews", "Customer reviews"],
          ["media", "Photos & films"],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="btn btn-outline">
            {label}
          </a>
        ))}
      </nav>
      {!usingSupabase && (
        <p className="rounded-lg border border-rule p-5 text-sm text-muted">
          Development storage is active. Connect Supabase and run both SQL files
          in the supabase folder before deploying admin uploads and customer
          reviews. Files saved locally do not persist on Vercel.
        </p>
      )}
      <section
        id="spotlights"
        className="scroll-mt-28 grid gap-8 lg:grid-cols-2"
      >
        <PromotionForm />
        <div>
          <h2 className="display mb-6 text-3xl">Your seasonal spotlights</h2>
          <ul className="space-y-4">
            {entries
              .filter((e) => e.kind === "promotion")
              .map((e) => {
                const p = e.payload as Promotion;
                return (
                  <li key={e.id} className="card-retro p-5">
                    <Image
                      src={p.image}
                      alt={p.heading}
                      width={600}
                      height={300}
                      className="aspect-[2/1] w-full rounded-lg object-cover"
                    />
                    <h3 className="display mt-4 text-2xl">{p.heading}</h3>
                    <p className="text-sm text-muted">
                      {p.season} · {p.enabled ? "Enabled" : "Hidden"} ·{" "}
                      {p.startsOn || "Immediately"} to{" "}
                      {p.endsOn || "No end date"}
                    </p>
                    <p className="mt-3 text-sm">{p.details}</p>
                    <AdminActionButton
                      action={togglePromotionAction.bind(null, e.id)}
                    >
                      {p.enabled ? "Hide spotlight" : "Enable spotlight"}
                    </AdminActionButton>
                    <div>
                      <DeleteButton
                        action={removeEntryAction.bind(null, e.id)}
                        label={p.heading}
                      />
                    </div>
                  </li>
                );
              })}
          </ul>
        </div>
      </section>
      <section
        id="new-services"
        className="scroll-mt-28 grid gap-8 lg:grid-cols-2"
      >
        <ServiceForm />
        <div>
          <h2 className="display mb-6 text-3xl">Added services</h2>
          <ul className="space-y-4">
            {entries
              .filter((e) => e.kind === "service")
              .map((e) => {
                const s = e.payload as ManagedService;
                return (
                  <li key={e.id} className="card-retro p-5">
                    <Image
                      src={s.image}
                      alt={s.name}
                      width={500}
                      height={250}
                      className="aspect-[2/1] w-full object-cover"
                    />
                    <h3 className="display mt-4 text-2xl">{s.name}</h3>
                    <a
                      href={`/services/${s.slug}`}
                      className="text-sm underline"
                    >
                      View service page
                    </a>
                    <div>
                      <DeleteButton
                        action={removeEntryAction.bind(null, e.id)}
                        label={s.name}
                      />
                    </div>
                  </li>
                );
              })}
          </ul>
        </div>
      </section>
      <section id="customer-reviews" className="scroll-mt-28 space-y-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <InvitationForm />
          <div>
            <h2 className="display mb-6 text-3xl">Review invitations</h2>
            <ul className="divide-y divide-rule">
              {invitations.map((i) => (
                <li key={i.id} className="py-4">
                  <p className="font-medium">{i.name}</p>
                  <p className="text-sm text-muted">
                    {i.event} ·{" "}
                    {i.revoked
                      ? "Revoked"
                      : i.usedAt
                        ? "Used"
                        : i.expired
                          ? "Expired"
                          : "Waiting for customer"}
                  </p>
                  <p className="text-sm text-muted">
                    Expires{" "}
                    {new Date(i.expiresAt).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                  {!i.usedAt && !i.revoked && (
                    <AdminActionButton
                      action={revokeInvitationAction.bind(null, i.id)}
                    >
                      Revoke code
                    </AdminActionButton>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <h2 className="display text-3xl">Customer submissions</h2>
        <ul className="grid gap-5 sm:grid-cols-2">
          {entries
            .filter((e) => e.kind === "guest-review")
            .map((e) => {
              const r = e.payload as GuestReview;
              return (
                <li key={e.id} className="card-retro p-6">
                  <p className="label">{r.status}</p>
                  <p className="mt-3 text-mustard">{"★".repeat(r.rating)}</p>
                  <p className="mt-3">“{r.quote}”</p>
                  <p className="mt-3 font-medium">
                    {r.name} · {r.event}
                  </p>
                  {r.status === "pending" && (
                    <AdminActionButton
                      action={approveReviewAction.bind(null, e.id)}
                    >
                      Approve & publish
                    </AdminActionButton>
                  )}
                  <div>
                    <DeleteButton
                      action={removeEntryAction.bind(null, e.id)}
                      label={`review by ${r.name}`}
                    />
                  </div>
                </li>
              );
            })}
        </ul>
      </section>
      <section id="media" className="scroll-mt-28 grid gap-8 lg:grid-cols-2">
        <ReelForm />
        <div>
          <h2 className="display mb-6 text-3xl">Instagram work reels</h2>
          <ul className="space-y-4">
            {entries
              .filter((e) => e.kind === "reel")
              .map((e) => {
                const r = e.payload as Reel;
                return (
                  <li key={e.id} className="card-retro p-5">
                    <h3 className="display text-2xl">{r.title}</h3>
                    <a
                      href={`https://www.instagram.com/reel/${r.shortcode}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm underline"
                    >
                      View on Instagram
                    </a>
                    <div>
                      <DeleteButton
                        action={removeEntryAction.bind(null, e.id)}
                        label={r.title}
                      />
                    </div>
                  </li>
                );
              })}
          </ul>
        </div>
      </section>
      <div className="grid gap-10 lg:grid-cols-2">
        <AddPhotoForm categories={[...galleryCategories]} />
        <AddVideoForm />
      </div>
      <AddReviewForm />

      <div>
        <h2 className="display mb-6 text-3xl">
          Album photos ({photos.length})
        </h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {photos.map((p) => (
            <li key={p.id} className="bg-parchment p-2">
              <Image
                src={p.imageUrl}
                alt={p.title}
                width={300}
                height={220}
                className="aspect-[4/3] w-full object-cover"
              />
              <p className="mt-2 truncate text-sm">{p.title}</p>
              <p className="text-[0.6rem] font-medium uppercase tracking-[0.25em] text-mustard">
                {p.category}
              </p>
              <DeleteButton
                action={deletePhotoAction.bind(null, p.id)}
                label={p.title}
              />
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="display mb-6 text-3xl">Event films ({videos.length})</h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <li key={v.id} className="flex gap-3 bg-parchment p-2">
              <Image
                src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`}
                alt=""
                width={160}
                height={90}
                className="h-[68px] w-[120px] shrink-0 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{v.title}</p>
                <a
                  href={`https://youtu.be/${v.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-wine underline"
                >
                  youtu.be/{v.youtubeId}
                </a>
                <DeleteButton
                  action={deleteVideoAction.bind(null, v.id)}
                  label={v.title}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="display mb-6 text-3xl">Reviews ({reviews.length})</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.id} className="bg-parchment p-4">
              <p className="text-mustard">{"★".repeat(r.rating)}</p>
              <p className="mt-1 line-clamp-3 text-sm italic">“{r.quote}”</p>
              <p className="mt-2 text-sm font-medium">{r.name}</p>
              <p className="text-xs text-muted">{r.event}</p>
              <DeleteButton
                action={deleteReviewAction.bind(null, r.id)}
                label={`review by ${r.name}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
