import type { Metadata } from "next";
import { Suspense } from "react";
import type { ReviewEditor } from "@/lib/content/managed-types";
import { getReviewEditor } from "@/lib/content/managed";
import { GuestReviewForm } from "./form";
export const metadata: Metadata = {
  title: "Share Your Experience",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};
async function InvitationForm({ searchParams }: PageProps<"/write-review">) {
  const { invite } = await searchParams;
  if (invite === undefined) return <GuestReviewForm />;
  let editor: ReviewEditor | null;
  try {
    editor = typeof invite === "string" ? await getReviewEditor(invite) : null;
  } catch {
    return <p role="alert" className="card-retro p-8">We couldn’t load your review. Please reopen this link in a moment.</p>;
  }
  if (editor && typeof invite === "string")
    return <GuestReviewForm key={invite} token={invite} editor={editor} />;
  return <p role="alert" className="card-retro p-8">This invitation is unavailable. Ask FD Events for a new review link.</p>;
}

export default function WriteReviewPage(props: PageProps<"/write-review">) {
  return (
    <section className="mx-auto grid max-w-6xl gap-16 px-6 pb-28 pt-44 lg:grid-cols-2">
      <div>
        <p className="tag">For our guests</p>
        <h1 className="display mt-6 text-5xl sm:text-6xl">
          Your celebration.
          <br />
          <em>Your words.</em>
        </h1>
        <p className="mt-7 text-muted">
          We loved being part of your day. Tell us about a favourite moment
          or something we could do better.
        </p>
      </div>
      <Suspense fallback={<p role="status">Loading your invitation…</p>}>
        <InvitationForm {...props} />
      </Suspense>
    </section>
  );
}
