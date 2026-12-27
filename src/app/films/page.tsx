import { getManagedContent } from "@/lib/content/managed";
import { ReelShowcase } from "@/components/reel-showcase";
import { youtubeReelsForDisplay } from "@/lib/content/video-links";
import { PageHero } from "@/components/page-hero";
import { site } from "@/config/site";
import { photo } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Event Reels & Wedding Highlights in Wayanad", description: "Watch FD Events videos on our website. Explore wedding décor, catering setups and celebrations, and follow our Instagram page for recent updates.", path: "/films", image: photo("photo-1743684821666-05b9c5046937"), imageAlt: "Wedding stage and floral decorations" });
export default async function FilmsPage() {
  const { reels } = await getManagedContent();
  const displayReels = youtubeReelsForDisplay(reels);
  return <>
    <PageHero showInstagramReels tag="Event reels" title={<>A look at <em>our events</em></>} image={photo("photo-1743684821666-05b9c5046937")} imageAlt="Wedding photograph for illustration" crumbs={[{ name: "Event Reels", path: "/films" }]} />
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <p className="mb-8 max-w-2xl text-lg text-muted">Wedding stages, catering arrangements and moments from the day. Select a reel to watch.</p>
      {displayReels.length ? <ReelShowcase reels={displayReels} /> : <div className="rounded-xl border border-rule bg-card p-8"><h2 className="display text-3xl">See our latest updates</h2><p className="mt-4 text-muted">Visit Instagram for recent posts, or ask our team to share work relevant to your event.</p><a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-wine mt-6">Visit our Instagram ↗</a></div>}
    </section>
  </>;
}
