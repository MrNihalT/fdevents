import { site } from "@/config/site";
import { InstagramIcon } from "./icons";

type ButtonStyle = { tone?: "dark" | "light"; size?: "sm" | "md" };

export function InstagramButton({ tone = "dark", size = "md", reels = false, showHandle = false }: ButtonStyle & { reels?: boolean; showHandle?: boolean }) {
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const icon = size === "sm" ? "h-4 w-4" : "h-[1.15rem] w-[1.15rem]";
  const colors =
    tone === "light"
      ? "border-cream/40 text-cream group-hover:border-mustard-soft group-hover:bg-mustard-soft group-hover:text-wine-deep"
      : "border-ink/30 text-ink group-hover:border-wine group-hover:bg-wine group-hover:text-cream";
  return (
    <a
      href={reels ? new URL("reels/", site.social.instagram).href : site.social.instagram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={showHandle ? `@${site.instagramHandle} on Instagram${reels ? " Reels" : ""} (opens in a new tab)` : `${site.name} on Instagram`}
      className="group inline-flex items-center gap-4 rounded-full align-middle"
    >
      <span className={`grid shrink-0 place-items-center rounded-full border transition-colors duration-300 ${box} ${colors}`}>
        <InstagramIcon className={icon} />
      </span>
      {showHandle && (
        <span className={`font-mono text-sm group-hover:underline underline-offset-4 ${tone === "light" ? "text-cream" : "text-muted"}`}>
          @{site.instagramHandle}
        </span>
      )}
    </a>
  );
}

export function SocialLinks(props: ButtonStyle) {
  return (
    <ul className="flex items-center gap-2.5">
      <li><InstagramButton {...props} /></li>
    </ul>
  );
}
