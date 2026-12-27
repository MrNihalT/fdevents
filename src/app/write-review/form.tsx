"use client";
import { useActionState } from "react";
import type { ReviewEditor } from "@/lib/content/managed-types";
import { submitReviewAction } from "./actions";
export function GuestReviewForm({ token, editor }: { token?: string; editor?: ReviewEditor }) {
  const [state, action, pending] = useActionState(submitReviewAction, {});
  if (state.ok)
    return (
      <div className="card-retro p-10" role="status">
        <h2 className="display text-3xl">Thank you for the memories.</h2>
        <p className="mt-5 text-muted">{state.message}</p>
        {token && <a href={`/write-review?invite=${token}`} className="btn btn-outline mt-5">Edit your review</a>}
      </div>
    );
  return (
    <form action={action} className="card-retro space-y-7 p-7 sm:p-10">
      {editor ? (
        <div>
          <h2 className="display text-3xl">{editor.review ? "Edit your review" : "Write your review"}</h2>
          <p className="mt-2 font-medium">{editor.name}{editor.event && ` · ${editor.event}`}</p>
          <p className="mt-2 text-sm text-muted">
            {editor.review && (editor.review.status === "approved" ? "Your review is published. " : "Your review is awaiting approval. ")}
            Keep this link private. You can reopen it to make changes until the invitation expires.
          </p>
          <input type="hidden" name="code" value={token} />
        </div>
      ) : (
        <label className="block">
          <span className="label">Your one-time invitation code</span>
          <input name="code" required maxLength={40} autoComplete="off" className="field font-mono" placeholder="Paste the code from FD Events" />
          <span className="mt-2 block text-sm text-muted">Received a personal link? Open it to go straight to your review.</span>
        </label>
      )}
      <label className="block">
        <span className="label">Your rating</span>
        <select name="rating" defaultValue={editor?.review?.rating ?? 5} className="field">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Tell us about your celebration</span>
        <textarea
          name="quote"
          required
          minLength={10}
          maxLength={2000}
          defaultValue={editor?.review?.quote ?? ""}
          rows={5}
          className="field"
        />
      </label>
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state.message && (
        <p role="alert" className="text-red-700">
          {state.message}
        </p>
      )}
      <button disabled={pending} className="btn btn-wine w-full">
        {pending ? "Saving…" : editor?.review ? "Save changes" : "Send your review"}
      </button>
      <p className="text-sm text-muted">
        By sending, you agree that FD Events may publish your review, rating and
        the name on your invitation after approval. Please leave out private
        contact information.
      </p>
    </form>
  );
}
