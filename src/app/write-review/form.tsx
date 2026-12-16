"use client";
import { useActionState } from "react";
import { submitReviewAction } from "./actions";
export function GuestReviewForm() {
  const [state, action, pending] = useActionState(submitReviewAction, {});
  if (state.ok)
    return (
      <div className="card-retro p-10" role="status">
        <h2 className="display text-3xl">Thank you for the memories.</h2>
        <p className="mt-5 text-muted">{state.message}</p>
      </div>
    );
  return (
    <form action={action} className="card-retro space-y-7 p-7 sm:p-10">
      <label className="block">
        <span className="label">Your invitation code</span>
        <input
          name="code"
          required
          maxLength={40}
          autoComplete="off"
          className="field font-mono"
          placeholder="Paste the code from FD Events"
        />
      </label>
      <p className="text-sm text-muted">
        Your review will use the name and event on your invitation. Codes are
        private, valid for 30 days and can be used once.
      </p>
      <label className="block">
        <span className="label">Your rating</span>
        <select name="rating" defaultValue="5" className="field">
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
        {pending ? "Sending…" : "Send your review"}
      </button>
      <p className="text-sm text-muted">
        By sending, you agree that FD Events may publish your review, rating and
        the name on your invitation after approval. Please leave out private
        contact information.
      </p>
    </form>
  );
}
