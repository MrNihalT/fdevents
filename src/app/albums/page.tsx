import { site } from "@/config/site";
import { GalleryGrid } from "@/components/gallery-grid";
import { JsonLd, imageGalleryJsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/motion";
import { SectionHeading } from "@/components/ornament";
import { PageHero } from "@/components/page-hero";
import { getGallery } from "@/lib/content";
import { photo } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Albums — Wedding & Event Photos, Wayanad",
  description:
    "Browse wedding, catering and stage-decoration images. Explore event styles and ask FD Events for recent work and arrangements available for your event.",
  path: "/albums",
  image: photo("photo-1465495976277-4387d4b0b4c6"),
  imageAlt: "Wedding rings and bridal bouquet",
  keywords: ["wedding photos Wayanad", "stage decoration photos Kerala", "event gallery Wayanad"],
});

export default async function AlbumsPage() {
  const items = await getGallery();
  return (
    <>
      <JsonLd data={imageGalleryJsonLd(items)} />
      <PageHero showInstagramReels
        tag="Our albums"
        title={
          <>
            Wedding, catering & <em>event gallery</em>
          </>
        }
        image={photo("photo-1465495976277-4387d4b0b4c6")}
        imageAlt="Wedding rings and bridal bouquet"
        crumbs={[{ name: "Albums", path: "/albums" }]}
      />
      <section className="mx-auto max-w-[90rem] px-6 py-28 sm:px-8">
        <Reveal>
          <SectionHeading tag="Browse by occasion" title={<>From our <em>albums</em></>}>
            {items.length > 0 && "Tap a photograph to enlarge it. Reference photographs are included for style and menu ideas."}
          </SectionHeading>
        </Reveal>
        {items.length ? (
          <GalleryGrid items={items} />
        ) : (
          <p className="text-center text-muted">New albums are on their way. <a href={new URL("reels/", site.social.instagram).href} className="text-wine underline underline-offset-4" target="_blank" rel="noopener noreferrer">See our recent events on Instagram</a>.</p>
        )}
      </section>
    </>
  );
}
