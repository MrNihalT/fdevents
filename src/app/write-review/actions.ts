"use server";
import { submitInvitedReview } from "@/lib/content/managed";
import type { FormState } from "@/app/admin/actions";
export async function submitReviewAction(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const code = String(form.get("code") ?? "").trim(),
    quote = String(form.get("quote") ?? "").trim();
  const rating = Number(form.get("rating"));
  if (String(form.get("website") ?? ""))
    return { message: "Please try again." };
  if (
    !/^[A-Fa-f0-9\s-]{24,40}$/.test(code) ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    quote.length < 10 ||
    quote.length > 2000
  )
    return {
      message:
        "Enter your invitation code, a rating and a review between 10 and 2,000 characters.",
    };
  try {
    await submitInvitedReview(code, rating, quote);
    return {
      ok: true,
      message:
        "Thank you for sharing your experience. Your review has been sent to FD Events for approval.",
    };
  } catch {
    return {
      message:
        "This code is invalid, expired or already used, or the service is unavailable. Please contact FD Events if you need help.",
    };
  }
}
