# The STRAT Hotel, Casino & Tower — Las Vegas

Independent website proposal by **KERIFEM DIGITAL VENTURES**, not commissioned, endorsed or approved by the property. This repository was already dedicated to the verified business. No affiliation is implied.

## Setup and QA

Use Node 22.13+ (tested on 22.22.3) and npm. `npm ci` installs the lockfile. Run `npm run dev` for development. `npm run typecheck`, `npm run lint` and `npm run build` verify TypeScript, run Oxlint and produce static assets in `dist/`. `npm run preview` serves the build at port 4173. No environment variables, secrets or server services required.

For the browser smoke test, leave preview running and in another terminal run `npx playwright install chromium` then `npm run qa`. Linux environments with the required shared libraries may instead use `BUNDLED_CHROME=1 npm run qa` with the packaged headless Chromium. The test exercises all seven views at 320, 390, 768, 1024 and 1440 px, checks for overflow, image decode errors and unexpected link destinations, tests mobile navigation, hero and gallery controls, and checks reservation dates, length of stay and form target. It does not place reservations, dial numbers or validate remote availability. Tested in Chromium, not on physical devices.

## Architecture

React + TypeScript on Vite with Tailwind CSS, Motion, Lucide, DM Sans and Anton. `src/data.ts` contains destination data and links, `src/main.tsx` contains view components, booking handoff and hash navigation, and `src/style.css` contains the responsive visual system. Relative assets work on project subpaths. The sitemap lists the single HTML document; hash views do not require server rewrites. The proposal uses `noindex` intentionally. Keep that directive until authorized, and change the sitemap and robots host if using another domain.

## Discovery and content provenance — 13 December 2026

[Exact Google Maps listing](https://maps.app.goo.gl/3DeP7gFxg9dNKkLC6) resolved to **The STRAT Hotel, Casino & Tower**, a four-star casino hotel in the hospitality sector at 2000 Las Vegas Blvd S, Las Vegas, NV 89104, USA (36.1475119, -115.1565537). Telephone +1 800 998 6937. Check-in 3 PM; check-out 11 AM. No complete property hours, customer email or WhatsApp were identified in the listing. Transient prices, venue open/closed statuses and review counts are not used. The listing describes a landmark at the north end of the Strip with a 1,149-foot observation tower. It shows king and two-queen configurations, amenities, a directory including STRAT Café, Top of the World and STRAT SkyPod, Street View and a photo collection. The site is designed for overnight guests and day visitors.

Associated information and imagery come from the [official site linked by Maps](https://thestrat.com/?utm_source=gmb&utm_medium=yext), including casino size, slots, table games, rooftop pool, SkyJump and links to dining and hotel reservations. Hotel search uses the linked reservation provider’s GET parameters for one room and adults only. The provider controls rates, inventory, policies and final inputs; confirm details there. No user data is stored by this app.

Photo references (WebP copies): [exterior](https://thestrat.com/galleries), [king](https://thestrat.com/rooms/standard/elevate-king), [queen](https://thestrat.com/rooms/standard/elevate-queen), [pool](https://thestrat.com/bars/swim-social), [observation deck](https://thestrat.com/tripbuilder/default/add), [casino](https://thestrat.com/casino/gaming/table-games), [tower](https://tickets.thestrat.com/event/strat-tower-observation-deck-experience-11-12-2026-1000/tower-only/seg?e=2P0), [dining, steak and visit](https://thestrat.com/). Rights remain with their respective owners. Obtain written permission for brand and photo use or replace the assets with licensed equivalents before client launch. Recheck facts, reservation handoff and third-party links before publishing.

## Deployment

- GitHub Pages: choose Settings → Pages → Source → GitHub Actions. After review, merge the proposal into main to trigger `.github/workflows/pages.yml`, or manually dispatch the workflow once available on the default branch. The Pages environment must permit the selected branch. The Actions run reports the actual deployment URL.
- Netlify alternative: select the project branch in an authorized account. `netlify.toml` runs `npm run build` and publishes `dist/`. Alternatively upload the contents of `dist/` to an existing static host. Do not publish source files as the website.

### Directions and guest interactions

The homepage and footer open driving directions. Plan Your Visit (`#visit`) also supports walking and transit, Apple Maps, an address copy fallback, and a clock in Las Vegas time. No location permission is needed on this site: Maps chooses or requests the origin. Google Maps returned the named property for the driving URL during verification. Routes and app launches depend on the device, location and provider. Gallery categories support keyboard navigation and horizontal swipes in the photo viewer.

`npm run qa` intercepts external navigation in the browser test, checks Google and Apple destination/mode parameters and the booking query, and tests copying the address and invalid booking dates. It does not test native apps, route coverage or payment. Run under a secure origin or localhost for clipboard support.

### Media pipeline and release checks

The full WebPs live in `public/`. `npm run dev` and `npm run build` generate smaller WebPs and JPEG backups locally via Sharp (`scripts/photos.mjs`). Publish the entire build, including `dist/optimized/`. `src/ResortImage.tsx` selects responsive sources and handles failures. When replacing a photo, update the full pixel width in that file and the label in `src/data.ts`. Keep the named property and direction URL in the static HTML fallback in sync with `src/Visit.tsx`.

The Pages workflow runs the browser checks against the production build before publishing. They cover the project subdirectory, gallery and detail viewers, simulated WebP/JPEG and script failures, and QR decoding from screenshots for each travel mode. QR codes are generated locally without collecting origins or using an external service.
