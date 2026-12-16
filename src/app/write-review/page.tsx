import type { Metadata } from "next";
import { GuestReviewForm } from "./form";
export const metadata: Metadata = {
  title: "Share Your Experience",
  robots: { index: false, follow: false },
};
export default function WriteReviewPage() {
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
          We loved being part of your day. Use the invitation code shared by our
          team to tell us how it felt — the little details, the favourite
          moments, and anything we could do better.
        </p>
      </div>
      <GuestReviewForm />
    </section>
  );
}
