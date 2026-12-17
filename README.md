# FD Events — Website

Classic, professional, SEO-optimised website for **FD Events**, an event management team in Wayanad, Kerala.
Built with Next.js 16 (App Router, Cache Components), Tailwind CSS v4, Motion (Framer Motion) and Lenis smooth scroll.

**Design:** a restrained cream-and-wine theme with serif headings, readable system-font body text,
clear call/WhatsApp links and fewer decorative effects. Pages use responsive WebP/AVIF images.
Seasonal offers appear in a compact dismissible popup; Instagram reel URLs become clean link cards.

## Quick start

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD
npm run dev                  # http://localhost:3000
```

## Where to edit things

| What | File |
| --- | --- |
| Business name, phone, WhatsApp, address, socials, map location | `src/config/site.ts` |
| Services (text, photos, features, SEO keywords), FAQs | `src/data/services.ts` |
| Colours & fonts (heritage theme) | `src/app/globals.css`, `src/app/layout.tsx` |
| Album photos, Instagram reel cards & client reviews | **`/admin`** in the browser (or `content/*.json`) |
| Site photos (hero, services, about…) | `public/images/` — referenced as `photo("photo-…")` via `src/lib/images.ts` |

The WhatsApp number is `918590962100`. Every "Book / Enquire" button opens WhatsApp with a pre-filled message, and the
enquiry form sends the visitor's event details (name, date, venue, guests, services) as the message.

All photos are stored in the project (`public/images/`), not hot-linked. To replace one, drop your own JPG in
`public/images/` and point the code at it. After adding a new Unsplash photo id anywhere in `src/` or `content/`,
run `node scripts/download-images.mjs` to fetch a local copy.

## Admin panel — `/admin`

Log in with `ADMIN_PASSWORD` to:

- upload work photos to the **Albums** (JPG/PNG/WEBP, up to 4 MB) with a title and category
- add **Event Reels** by pasting an Instagram reel link, with no extra fields
- add **client reviews** (name, event, star rating, text) — shown on the home page carousel and `/reviews`
- delete any of the above

Changes show on the site immediately.

> **Sample content:** the albums use Unsplash stock photos, sample reviews are excluded from public pages. Reference photos are labelled. Add genuine event
> photographs and customer reviews before presenting them as client work.

## Storage: local now, Supabase later

Pages never talk to storage directly. They go through `src/lib/content`.

- **Now (default):** photos, films and reviews are stored in `content/` (`gallery.json`, `videos.json`, `reviews.json`, `uploads/`).
  This works on a VPS / any Node host (`npm run build && npm start`). It does **not** persist on serverless hosts like
  Vercel, so use Supabase there.
- **Supabase:** 
  1. Create a project and run `supabase/schema.sql`, then `supabase/managed-content.sql` in the SQL editor.
  2. Add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the environment.
  3. Optionally import the current content: `node --env-file=.env.local scripts/seed-supabase.mjs`.
  4. Rebuild. The site switches to Supabase automatically (the admin header shows which storage is active).

## SEO included

- Keyword-led titles under 60 characters and ~150-character descriptions on every page (`src/lib/seo.ts`)
- A dedicated landing page per service (`/services/[slug]`), e.g. "Catering in Wayanad, Kerala"
- Per-page Open Graph / Twitter cards with real photos (nice previews on WhatsApp, Facebook, X)
- Structured data (JSON-LD): LocalBusiness + WebSite graph (address, geo, hours, contact point, services,
  social profiles), Service, FAQPage, BreadcrumbList, ImageGallery, VideoObject
- `sitemap.xml` with image and video entries, `robots.txt`, web manifest, Apple touch icon, geo meta tags
- Google Search Console verification via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
- Performance: static prerendering, AVIF/WebP images at high quality, home-page film loads on click,
  security headers

Before launch: set `NEXT_PUBLIC_SITE_URL` to the real domain, fix the real address/email/social links in
`src/config/site.ts`, add the Search Console verification code, submit the sitemap in Google Search Console,
and create a Google Business Profile with the same name, address and phone (this matters most for local search).

---

Developed by [nihalt.in](https://nihalt.in)

## PWA installation and offline support

The app includes 192px/512px icons, a maskable icon, manifest shortcuts, and an installation control in the footer.
Chrome/Edge can offer a native install prompt when eligible; on iPhone/iPad use Safari → Share → Add to Home Screen.
Install UI depends on the browser. HTTPS (or localhost) is required.

The service worker registers in production only. It caches **only `/offline.html`**, a self-contained contact page.
It never caches page HTML, Next.js RSC responses, admin data, forms, uploads or third-party requests.
Full navigation while offline displays the contact page; the full gallery and videos require a connection.
Next.js client-side transitions may show their own connection error while offline; reload to reach the fallback.
To test: build and start production, open the site once online, wait for the service worker to activate, then go
 offline and reload a public page. Check DevTools → Application for the manifest, icons and service worker.
Run `node --test tests/pwa.test.mjs` for the worker policy checks (these do not replace browser lifecycle testing).
Bump `fd-events-offline-v1` in `public/sw.js` whenever the offline page's contact details change.

## SEO domain and launch steps

Temporary public address: **https://fdevents.vercel.app**.
When a custom domain is purchased, set **`NEXT_PUBLIC_SITE_URL`** in `.env.local` and in Vercel's project
Environment Variables to the final HTTPS origin (without a trailing slash), then rebuild/redeploy.
The fallback in `src/config/site.ts` is the temporary Vercel URL; update it too when switching domains.
Use Vercel's domain settings to permanently redirect the previous public host to the final domain.

The target search topics are event management and event management teams in Wayanad, catering teams in Wayanad,
and event management in Kerala. Correctly spelled Wayanad appears in readable headings, page titles, FAQs,
service descriptions and internal links. The “best” phrases are used as customer questions, without invented
rankings, awards or review counts. Metadata keywords are included, but Google does not use that tag for ranking.
The supplied competitor HTML was used only as a structural reference: none of its analytics IDs, verification
codes, reviews, business claims or photos were copied.

After deployment:

1. Add your own Google Search Console verification code as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and redeploy.
2. Submit `/sitemap.xml` and inspect the home, Wayanad, Kerala coverage and catering URLs in Search Console.
3. Create or update FD Events' Google Business Profile with matching name, address and phone numbers.
4. Replace the sample photos, videos and written example reviews with genuine FD Events work before launch.
5. Check the real hours, map pin and remaining Facebook/YouTube profile links; generic placeholder social URLs
   are excluded from structured data. No competitor rating or certification is asserted for FD Events.

The PWA and SEO changes do not guarantee a search position or rich-result display. A manifest is not a Google
ranking shortcut; useful content, accurate local information, genuine reviews and a crawlable live domain matter.

Production smoke check: start the app on port 3002, then run `node scripts/check-seo-pwa.mjs`.
Set `CHECK_ORIGIN` for another local port and `NEXT_PUBLIC_SITE_URL` for a new canonical domain.

## Client dashboard: seasonal events, services, reels and invited reviews

The existing `/admin` password login now manages:

- **Seasonal spotlights:** upload a picture, heading, season and details. Optional inclusive start/end dates use
  Asia/Kolkata. The newest eligible spotlight appears first, followed by the four signature slides. Hide, enable
  or delete spotlights from the dashboard. Allow up to a minute for scheduled start/end changes on cached pages.
- **Services:** add a unique URL name, photo, summary, description and included features. The service appears in
  `/services`, its own `/services/[slug]` page, the sitemap, footer and contact/service enquiry forms.
- **Instagram work reels:** paste only a public Instagram reel URL. No title, description or cover upload.
  Portrait cards have a larger selected card, smaller neighbours and previous/next controls. Existing covers
  remain usable. Playback within the card requires the optional account connection below; otherwise clicking
  opens the matching reel on Instagram. No Instagram iframe, likes or comments are displayed.
- **Review invitations:** enter a customer name and event, then generate a random one-time code. Copy it immediately
  and send it with `/write-review`. Only a SHA-256 hash is stored. Codes expire in 30 days and can be revoked.
  Customers cannot change the invitation's name/event. Submitted reviews wait for admin approval before publication.
  Deleting a submission does not re-enable its used code; issue a new invitation if needed.

### Enable the live backend

1. Create a free Supabase project in a region near the website's visitors/server (for example a nearby India region
   when available). Choose the region carefully; it affects latency more than a blanket platform comparison.
2. Run `supabase/schema.sql`, then **`supabase/managed-content.sql`** in the Supabase SQL editor.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, server-only `SUPABASE_SERVICE_ROLE_KEY`, and a strong `ADMIN_PASSWORD`
   in the hosting environment, then rebuild. Never expose the service-role key through a NEXT_PUBLIC variable.
4. Test the entire flow: generate invitation → open `/write-review` → paste code → submit → approve in `/admin`.
5. The supplied SQL consumes invitation codes in one database transaction using a row lock, preventing concurrent
   redemptions. Pending reviews and invitation hashes are server-only tables protected by RLS and restricted grants.

Supabase is not configured automatically. Until its credentials and SQL are installed, local development uses
`content/managed.json`; that file contains private customer records and is ignored by Git. Managed writes on Vercel
are intentionally blocked without Supabase because a deployment filesystem cannot persist them. Existing local
photos/reviews and the new managed entries need separate migration if created during development; the existing seed
script handles only the original content collections. Customer codes are never stored as plaintext.

Uploads are validated and compressed with Sharp to WebP at a maximum of 1920px before storage. This reduces storage
and bandwidth; no paid Supabase image-transformation feature is required. Instagram URLs are displayed as clean cards that open Instagram. No Instagram scripts, comments, likes or
third-party iframe load on the website. YouTube has been removed from the website UI and sitemap; old database
records are retained as legacy data and are not published. Supplied HEIC originals stay local and are ignored by Git. The earlier higher-quality stock photos are used on
the public site; the supplied stage/catering copies are retained in the workspace but are not published in the gallery.

Run `node --test tests/managed-content.test.mjs` to check code redemption races, revocation/expiry, review visibility,
seasonal date boundaries, local write concurrency and Instagram URL validation. These exercise the local provider;
run the live invitation flow after installing the SQL to verify database permissions and the RPC deployment.

Hosting note: Vercel Hobby is restricted to personal/non-commercial usage. Confirm an appropriate hosting plan for
this business site; a free database does not remove hosting-plan restrictions. No paid service has been purchased.

## How to verify Supabase

Open `/admin`, sign in, and find **Backend connection**.

- **Not configured · local storage:** one or both server environment variables are missing.
- **Configured · test needed:** credentials exist, but this is not proof of a live connection.
- Press **Test Supabase connection** to query all four active tables and verify the public `gallery` bucket.
- **Connected to Supabase:** every read check passed; the panel shows the time of the test.
- **Connection failed:** inspect the failed checks, project activity, server key and both SQL migrations.

After a successful read test, upload a photo and complete a test invitation → customer submission → approval
workflow to confirm write permissions and the review RPC. This diagnostic never exposes keys and is available
only to a signed-in admin. Configure environment variables separately in local `.env.local` and the deployment
host, then restart/redeploy. A locally connected project does not prove that the live deployment is connected.

## December 2026 SEO, content and media review

The reviewed competitors (https://vibgyors.com/ and https://eventsmanagementkerala.com/) have dedicated service
pages, portfolios, internal links, FAQs and visible reviews. Melodia also displays awards/press references.
Those are observable content/trust features; they do not prove why Google orders results for a particular query.
Rankings vary by searcher and location. No first-place ranking is promised.

- `/sitemap.xml` includes public service, location, gallery, reel and planning-guide pages. Private review forms
  and admin are excluded. No YouTube video entries remain. Last-modified values only reflect known content dates.
- `/robots.txt` points to that sitemap and disallows admin/API crawling; admin and review submission pages use noindex.
- Use `NEXT_PUBLIC_SITE_URL` for the temporary/custom canonical host. Submit the sitemap and verify ownership in
  Google Search Console after deployment. Confirm robots/canonicals on the live domain.
- `/planning-guide` provides a useful venue/catering/quotation checklist. The homepage uses plain booking information
  rather than repeated superlatives. Sample testimonials are filtered from public output and new seed imports.
- The confirmed email is `fdevents100@gmail.com`. A precise street address, postal code and business pin have not
  been confirmed; guessed street/coordinate details are excluded from SEO. Confirm those before local-business launch.
- Original JPGs are retained. Run `node scripts/optimize-images.mjs` after adding photos to regenerate WebP
  derivatives and `src/data/image-assets.json`. The first measured batch of 57 originals was 41,985,439 bytes;
  derivatives totalled 17,056,670 bytes (59% smaller). This is visually tuned lossy compression, not mathematically
  lossless conversion. Next Image additionally serves responsive AVIF/WebP sizes.
- Offer popup: uses the newest enabled promotion within its dates, waits 1.5 seconds, occupies part of the page,
  never locks scrolling, has Close/Not now controls, supports Escape, and stays dismissed for the browser session.
- Reel cards: paste only the Instagram URL in admin. Cards open Instagram unless automatic previews are connected.
  The Instagram player’s own interface cannot be restyled across origins, so no cropped iframe is used.

Remaining launch work: real photographs/reviews, verified business details, a completed Google Business Profile
where eligible, Search Console verification/sitemap submission, and measurement of search traffic and Core Web Vitals.


## URL-only Instagram reels and automatic previews

Run `supabase/instagram-reels-url-only.sql` in Supabase SQL Editor after the base migrations. It adds canonical
URLs to existing reel payloads without removing their covers or changing reviews/services. The existing JSON
schema already accepts URL-only records; no title or description column needs to be dropped.

A public Instagram URL alone does not provide a reliable standalone thumbnail or video file. For actual video
previews in the portrait cards, connect the business's Instagram professional account through Meta's Instagram
API with Instagram Login, with `instagram_business_basic` access. Set server-only `INSTAGRAM_USER_ID` and
`INSTAGRAM_ACCESS_TOKEN` in `.env.local` and your deployment settings, then restart/redeploy. Never use
`NEXT_PUBLIC_` for the token. The account ID is the numeric Instagram account ID, not its username.
See https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started
and https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media .

The server matches saved URLs to up to 100 recent posts belonging to that account, caches results for 15 minutes,
and uses Meta's returned media/thumbnail URLs. Cards do not download video until selected. Tokens and signed
media URLs can expire; maintain the account token in Meta, and a failed video falls back to its Instagram link.
Older posts, private/unavailable media, expired tokens or missing credentials may show a preserved legacy cover
or neutral FD placeholder. The admin's configured message confirms settings exist, not a successful live API test.
No Meta account credentials have been configured or live-tested as part of this change.


## Favicon and restrained motion

`src/app/icon.svg` is the FD monogram; `node scripts/generate-favicon.mjs` regenerates the 16/32/48 px
`src/app/favicon.ico` fallback. Next automatically adds both icon links. Existing home-screen icons remain available.
Hero photos and copy now paint immediately, with no curtain, delayed text or scroll-linked parallax. A short
CSS entrance, gentle card hover and smaller scroll reveals preserve the classic feel. Reduced-motion preferences
disable CSS transitions/animations and are respected by Motion. Only the three visible reel cards mount media,
and reel videos start downloading when selected. No extra animation library was installed.
