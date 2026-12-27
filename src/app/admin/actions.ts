"use server";

import { updateTag } from "next/cache";
import { isAdmin, signIn, signOut } from "@/lib/auth";
import { GALLERY_TAG, REVIEWS_TAG, content } from "@/lib/content";
import { galleryCategories } from "@/lib/content/types";

export type FormState = { ok?: boolean; message?: string; code?: string; reviewPath?: string };

const MAX_UPLOAD = 4 * 1024 * 1024;

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in.");
}

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const ok = await signIn(String(form.get("password") ?? ""));
  return ok ? { ok: true } : { message: "Sign-in failed. Check your password, or wait 10 minutes before trying again." };
}

export async function logoutAction() {
  await signOut();
}

export async function addPhotoAction(_: FormState, form: FormData): Promise<FormState> {
  try {
    await requireAdmin();
    const title = text(form, "title");
    const category = text(form, "category");
    const file = form.get("file");
    const upload = file instanceof File && file.size > 0 ? file : undefined;

    if (!title || title.length > 160) return { message: "Add a title up to 160 characters." };
    if (!(galleryCategories as readonly string[]).includes(category)) return { message: "Choose a category." };
    if (!upload) return { message: "Please choose a photo to upload." };
    if (upload.size > MAX_UPLOAD) return { message: "Photo must be under 4 MB." };

    await content.addGalleryItem({ title, category, file: upload });
    updateTag(GALLERY_TAG);
    return { ok: true, message: "Photo added to the gallery." };
  } catch (e) {
    return { message: (e as Error).message };
  }
}

export async function deletePhotoAction(id: string) {
  await requireAdmin();
  await content.deleteGalleryItem(id);
  updateTag(GALLERY_TAG);
}

export async function addReviewAction(_: FormState, form: FormData): Promise<FormState> {
  try {
    await requireAdmin();
    const name = text(form, "name");
    const quote = text(form, "quote");
    const rating = Number(text(form, "rating"));
    if (!name || name.length > 100 || !quote || quote.length > 2000 || text(form, "event").length > 160) return { message: "Add a name (up to 100), event (up to 160) and review (up to 2,000 characters)." };
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { message: "Rating must be 1–5." };

    await content.addReview({ name, event: text(form, "event"), rating, quote });
    updateTag(REVIEWS_TAG);
    return { ok: true, message: "Review added." };
  } catch (e) {
    return { message: (e as Error).message };
  }
}

export async function deleteReviewAction(id: string) {
  await requireAdmin();
  await content.deleteReview(id);
  updateTag(REVIEWS_TAG);
}
