# Event registration operations

The static `/events` page POSTs to the same-origin `/api/events/register` Worker. The Worker verifies Turnstile, enforces a per-IP limit and the shared `data/events.json` catalog, then sends a secret-authenticated request to an Apps Script bound to one dedicated Google Sheet. No endpoint exposes leads. A successful response means the receiver flushed the row or found an existing event/email or request ID. The receiver serializes web writes with a script lock; manual edits must not occur while a row is being written. If a response is lost, the form keeps its retry ID in session storage; the Sheet also deduplicates event and normalized email across sessions. A repeated registration does not update existing contact details.

## Provision the dedicated Sheet

1. Sign in to the intended VNT Google account (`mau@global-teki.com` per VNT documentation) and verify the account identity before creating anything. In VNT Drive create `02_Sales/Sales-Operations/VNTechies/Event-Registrations` and a new Google Sheet in it. Do not reuse existing lead sheets.
2. Name the tab `Leads`, set spreadsheet timezone to Asia/Ho_Chi_Minh, format columns as plain text and put these exact headers in row 1:

   `Request ID | Event ID | Event | Received at (Asia/Ho_Chi_Minh) | Name | Email | Phone (text) | Source | UTM / source | Conversation link | Responsible staff | Follow-up status | Meet link sent | Meet link sent at | Notes`

3. Open Extensions → Apps Script from the Sheet, replace the code with `Code.gs`, and add script property `RECEIVER_SECRET` with a long random secret (e.g. `openssl rand -hex 32`). Deploy as a web app executing as the owner, accessible to anyone, so Cloudflare can call it. Authorize the requested Sheet permissions in the verified VNT account. Keep the deployment URL and secret private. Do not log payloads or place either in client code, source control, or a public issue. Redeploy a new version after changes.
4. The owner authorized **anyone with the link: Viewer** for this new Sheet. This exposes every lead's name, email, phone and notes to anyone who receives the link; do not put the link in the site or repository. Add Hiếu and other staff individually as Editors once their email addresses are known. Never grant public Editor. Keep access and retention under review.

## Worker and site deployment

Provision a Cloudflare Turnstile widget for `vntechies.dev`. Its site key is public; its secret is private. Set the Cloudflare Pages build environment variable `NEXT_PUBLIC_TURNSTILE_SITE_KEY` to the site key and rebuild the site. The form deliberately stays disabled if it is absent. Configure any zone-level CSP to allow `https://challenges.cloudflare.com` in `script-src` and `frame-src` (and `child-src` if present); Next's headers configuration is not applied by a static export. Avoid caching the API route.

Use Wrangler 4.36.0 or newer and choose a rate-limit namespace ID unique within the account (1001 is a placeholder). Limits are approximate and per Cloudflare location; shared IPs can be affected. Use a Cloudflare account token with Workers Scripts write, Workers Routes edit on the vntechies.dev zone, and Turnstile widget management/read as needed; rate limiting binding availability must be enabled for the account. Install a current Wrangler and authenticate through the authorized account. From the repository root:

```sh
cd events-worker
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put SHEET_RECEIVER_URL
npx wrangler secret put SHEET_RECEIVER_SECRET
npx wrangler deploy
```

Each secret command prompts for its value; never paste values into commands or logs. Confirm the script and rate-limit binding deployed, and confirm the exact `vntechies.dev/api/events/register` route in `wrangler.toml` is active and does not conflict with another route. Deploy the Pages build containing the same catalog and site key. Coordinate both deployments for every catalog change: a newly added event must exist and be open in both builds before announcing it. Set `open` false to close early; the Worker also rejects at `startsAt` (an explicit offset is required). Add a unique ID, title, description, `displayTime`, and `startsAt` for each event; optional `headline`, `image`, `imageAlt`, `imageWidth`, `imageHeight`, `benefits`, `type`, `fee`, `format`, `speaker`, `speakerRole`, `topics`, and `agenda` populate the event details. The page orders events by start time and initially selects the earliest open event. No Meet URL has been supplied; do not invent one.

Before announcing, submit a clearly marked synthetic registration through the production form, verify exactly one row and text-preserved phone in the dedicated Sheet, retry it and confirm no duplicate; delete the synthetic row afterward. Test invalid fields, Turnstile failure and a receiver outage without real student data. A browser success without a visible Sheet row is not an end-to-end pass. Monitor failures and rotate the receiver secret in Apps Script and Worker together if exposed.

## Staff inbox workflow

For an inbox lead, add a row to the same `Leads` tab: use a unique request ID, the catalog Event ID and title, current Vietnam local date/time, name, normalized email, phone as plain text, `inbox` as Source, and any UTM/source and conversation link. Check existing rows for the same event/email first. Record responsible staff, follow-up status, and notes in their columns. If a real Meet link is later provided, send it manually using the existing inbox process, and record whether and when it was sent; this application does not send messages. Staff must treat untrusted input beginning with `=`, `+`, `-`, `@`, or whitespace followed by one of these as literal text (prefix an apostrophe); format phone as plain text before entry. Do not put confidential credentials into notes. Manual edits are not protected by the script lock, so coordinate them with incoming writes and avoid sorting or moving rows during registration.

## Local checks

Run `node --test events-worker/*.test.mjs` and `npm run build`. The live integration requires the provisioned services and cannot be proved by these tests.
