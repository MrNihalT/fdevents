"use server";
import { updateTag, revalidatePath } from "next/cache";
import { REVIEWS_TAG } from "@/lib/content";
import { submitInvitedReview, MANAGED_TAG } from "@/lib/content/managed";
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
        "Check your invitation, choose a rating and enter a review between 10 and 2,000 characters.",
    };
  try {
    await submitInvitedReview(code, rating, quote);
    updateTag(MANAGED_TAG);
    updateTag(REVIEWS_TAG);
    revalidatePath("/admin");
    return {
      ok: true,
      message:
        "Thank you for sharing your experience. Your review has been saved. FD Events checks new reviews and edits before publishing.",
    };
  } catch {
    return {
      message:
        "We couldn’t save your review. Please try again or ask FD Events to check your invitation.",
    };
  }
}
