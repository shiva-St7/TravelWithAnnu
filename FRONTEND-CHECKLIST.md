# TravelWithAnnu frontend audit

| Original gap | Completed static experience |
| --- | --- |
| Journeys was a heading | /trips compares two routes and lists three future destinations |
| Route links lost their selection | /trips?trip=kailash-by-helicopter and /trips?trip=kailash-via-lhasa show 10 and 13 days, meals, altitude, departures, inclusions and print controls |
| Stories had no content | /stories links to three sample articles in src/data/journal.js |
| Gallery had no content | /gallery displays nine local images with filters, captions, arrow navigation and Escape to close |
| Contact was empty | /contact supports trip and interest query parameters, validation, preview, editing, copying and text downloads |
| Footer used dummy destinations | Route and private group links carry their selection. Removed empty social profiles and fictitious phone and email links |
| Policy links opened Contact | /privacy and /terms describe the static preview |
| Invalid URLs were blank | Unknown routes, journeys and stories show a recovery link |
| Home portrait moved 700% | Removed the duplicate portrait and reduced movement to 6% |
| Generic metadata and mobile navigation lint error | Added page titles, description, mountain icon and route-based menu reset |

## Repeatable checks

From frontend, run npm.cmd run lint, node check-routes.mjs and npm.cmd run build.
The route check renders React markup in memory and verifies linked pages, image paths, itinerary counts, form selections and fallback states.

## Browser checks done in Chrome (24 Dec 2026)

- Every page at 320, 390, 768, 1024 and 1440 px: no sideways scrolling, broken images or console errors.
- Contact form validation, editing, copy and download. Gallery keyboard controls. Mobile menu. Print layout with closed days.
- Not tested: Safari, Firefox and physical phones.

## Notes

- Shared animations live in src/Components/Motion.jsx and respect the reduced motion setting.
- public/images holds web-sized photos. The full-size originals are in image-originals and are not deployed.

## Content to confirm

- Confirm photos, stories, itinerary details and departure windows with the organiser before publishing.

## Live launch dependencies

- Provide approved contact channels, social links, pricing and booking policies.
- Connect enquiry delivery and provide success, retry and error handling. The current draft disappears on navigation or refresh.
- Review final privacy and terms text against the deployed service.
- Configure the static host to return index.html for client-side routes on refresh.
