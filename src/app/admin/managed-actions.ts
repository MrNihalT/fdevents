"use server";

import { randomUUID } from "node:crypto";
import { updateTag, revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { content, GALLERY_TAG, REVIEWS_TAG } from "@/lib/content";
import { services } from "@/data/services";
import {
  createInvitation,
  saveEntry,
  deleteEntry,
  listEntries,
  revokeInvitation,
  MANAGED_TAG,
} from "@/lib/content/managed";
import { parseInstagramShortcode } from "@/lib/content/video-links";
import type { GuestReview, Promotion } from "@/lib/content/managed-types";
import type { FormState } from "./actions";

const text = (f: FormData, key: string) => String(f.get(key) ?? "").trim();
async function admin() {
  if (!(await isAdmin()))
    throw new Error("Please sign in to manage this content.");
}
function refresh() {
  updateTag(MANAGED_TAG);
  updateTag(REVIEWS_TAG);
  revalidatePath("/", "layout");
}
async function image(f: FormData, title: string, category: string) {
  const file = f.get("file");
  if (!(file instanceof File) || !file.size)
    throw new Error("Choose an image to upload.");
  if (file.size > 4 * 1024 * 1024) throw new Error("Image must be under 4 MB.");
  const item = await content.addGalleryItem({ title, category, file });
  updateTag(GALLERY_TAG);
  return item.imageUrl;
}
const error = (e: unknown): FormState => ({
  message: e instanceof Error ? e.message : "Could not save. Please try again.",
});

export async function promotionAction(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  try {
    await admin();
    const heading = text(f, "heading"),
      details = text(f, "details"),
      season = text(f, "season");
    if (
      !heading ||
      heading.length > 100 ||
      !details ||
      details.length > 600 ||
      season.length > 40
    )
      throw new Error(
        "Add a heading (up to 100 characters), season and details (up to 600).",
      );
    const startsOn = text(f, "startsOn"),
      endsOn = text(f, "endsOn");
    if (
      [startsOn, endsOn].some(
        (d) =>
          d &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !Number.isFinite(Date.parse(d))),
      )
    )
      throw new Error("Choose valid dates.");
    if (startsOn && endsOn && endsOn < startsOn)
      throw new Error("The end date must follow the start date.");
    await saveEntry("promotion", {
      id: randomUUID(),
      heading,
      details,
      season,
      startsOn,
      endsOn,
      enabled: true,
      image: await image(f, heading, "Seasonal"),
    });
    refresh();
    return {
      ok: true,
      message:
        "Seasonal promotion saved. The newest active promotion appears before the four main slides.",
    };
  } catch (e) {
    return error(e);
  }
}
export async function togglePromotionAction(id: string) {
  await admin();
  const entry = (await listEntries("promotion")).find((e) => e.id === id);
  if (!entry) return;
  const p = entry.payload as Promotion;
  await saveEntry("promotion", { ...p, enabled: !p.enabled });
  refresh();
}
export async function serviceAction(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  try {
    await admin();
    const name = text(f, "name"),
      excerpt = text(f, "excerpt"),
      description = text(f, "description");
    const slug = text(f, "slug").toLowerCase();
    if (
      !name ||
      name.length > 80 ||
      !excerpt ||
      excerpt.length > 260 ||
      !description ||
      description.length > 3000
    )
      throw new Error(
        "Add a name, short summary and description within the shown limits.",
      );
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 90)
      throw new Error(
        "Use a URL name like floral-decoration (lowercase letters, numbers and hyphens).",
      );
    const existing = await listEntries("service");
    if (
      services.some((s) => s.slug === slug) ||
      existing.some((e) => "slug" in e.payload && e.payload.slug === slug)
    )
      throw new Error("This URL name is already used. Choose another.");
    await saveEntry("service", {
      id: randomUUID(),
      name,
      slug,
      title: `${name} in Wayanad`,
      icon: "stage",
      excerpt,
      description: description.split(/\n\s*\n/).filter(Boolean),
      features: text(f, "features")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
      image: await image(f, name, "Services"),
      keywords: [`${name} Wayanad`, `${name} Kerala`],
    });
    refresh();
    return {
      ok: true,
      message:
        "Service published. It now has its own page and appears in the services collection.",
    };
  } catch (e) {
    return error(e);
  }
}
export async function reelAction(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  try {
    await admin();
    const title = text(f, "title"),
      shortcode = parseInstagramShortcode(text(f, "url")),
      description = text(f, "description");
    if (!title || title.length > 120 || !shortcode || description.length > 500)
      throw new Error(
        "Add a title and a valid public Instagram reel/post link. Paste the link, not iframe code.",
      );
    await saveEntry("reel", {
      id: randomUUID(),
      title,
      shortcode,
      description,
    });
    refresh();
    return {
      ok: true,
      message:
        "Instagram reel added to Event Films. Private or non-embeddable posts may need to be viewed on Instagram.",
    };
  } catch (e) {
    return error(e);
  }
}
export async function inviteAction(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  try {
    await admin();
    const name = text(f, "name"),
      event = text(f, "event");
    if (!name || name.length > 100 || event.length > 160)
      throw new Error(
        "Add a customer name (up to 100 characters) and event (up to 160).",
      );
    const code = await createInvitation(name, event);
    revalidatePath("/admin");
    return {
      ok: true,
      message:
        "Copy this code now; only its secure hash is stored. It expires in 30 days and can be used once.",
      code,
    };
  } catch (e) {
    return error(e);
  }
}
export async function revokeInvitationAction(id: string) {
  await admin();
  await revokeInvitation(id);
  revalidatePath("/admin");
}
export async function removeEntryAction(id: string) {
  await admin();
  await deleteEntry(id);
  refresh();
}
export async function approveReviewAction(id: string) {
  await admin();
  const entry = (await listEntries("guest-review")).find((e) => e.id === id);
  if (!entry) return;
  await saveEntry("guest-review", {
    ...(entry.payload as GuestReview),
    status: "approved",
  });
  refresh();
}
