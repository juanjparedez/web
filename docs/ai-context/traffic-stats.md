# Server-side traffic stats

Replaces the manual Cloudflare snapshot. Nothing to run by hand.

## How it works

`worker.js` wraps the OpenNext handler. After each response it calls
`recordTraffic()` inside `ctx.waitUntil`, so the visitor never waits for D1.
Static files served by the `ASSETS` binding never reach the Worker; `_next/*`
and files with an extension that do reach it are skipped unless they fail.

| Table | What | Retention |
|---|---|---|
| `filtered_pages` | page views per day × path × locale × country × referrer | 400 days |
| `filtered_visitors` | daily-rotating HMAC(day, ip, ua) → unique visitors per day | 400 days |
| `traffic_recent` | daily keyed digest of visitor, locale and path for repeat suppression | through next UTC day |
| `traffic_requests` | requests per day × kind (page/nav/api/asset/other) × status class × bot | 400 days |
| `traffic_clients` | per client: HMAC(ip), /24 or /48 prefix, ASN, provider, country, UA, requests, errors, 404s, last path | 14 days |

Public and admin audience figures use only the filtered tables, starting at rollout.
Legacy `traffic_pages` and `traffic_visitors` expire on their original schedule.
Visitors are estimates per UTC day. The tile shows the latest day, including partial days.

Count only successful localized production GETs with browser fetch metadata.
HTML requires a user-activated document navigation. RSC requires a same-origin
route change, router state and a component response. Ignore prefetch, admin,
DNT/GPC, known bot UAs, verified bots and Cloudflare bot scores 1–29.
A repeated page in the same locale counts once per visitor for 30 seconds.
Cached navigations and browsers missing these headers can be missed.
Automated clients that mimic browser behaviour can still pass.

The Worker checks the owner session before counting. The owner profile response
also marks the browser with `hios_exclude_traffic=1` for one year, including after
logout. Other team browsers can opt out in `/es/workbench/settings`. This marker
suppresses optional analytics too. Keep request diagnostics separate for abuse triage.

Raw IPs are never stored. The HMAC key is the `ANALYTICS_SALT` Worker secret,
falling back to `GITHUB_CLIENT_SECRET`. Changing the secret resets client ids.

The schema lives in `lib/traffic/schema.ts` and migrations 0009 and 0011
(the self-test keeps them equal). The Worker also runs `CREATE TABLE IF NOT
EXISTS` once per isolate, so a deploy without `npm run db:migrate` still works.

Flood protection: a client over 120 requests/minute (per Cloudflare location)
stops being written until it slows down, so it cannot burn the D1 write quota.
A new visitor’s first page can write five rows including diagnostics.

## Where to read it

- Public: `/stats` → `/api/stats/public` (30 days, rows with < 2 hits hidden, edge-cached 1 h).
- Owner: `/admin` → `/api/admin/traffic?days=N` (full lists, request breakdown, heaviest clients).

## Blocking abuse

Find the client in `/admin` (many requests, many 404s, scanner paths like
`/wp-login.php`). Block in Cloudflare → Security → WAF → custom rule using the
IP prefix (`ip.src in {203.0.113.0/24}`), the ASN (`ip.geoip.asnum eq 12345`),
or the user agent.

## Admin access (passkey)

`/admin` and `/admin/traffic` need two things: the owner's GitHub session
(`isOwner`, GitHub id 37183343) and a passkey step-up (WebAuthn, so
fingerprint, face or device PIN). `GET /api/admin/traffic` enforces both on the
server (`requireAdmin` in `lib/admin/context.ts`); the UI gate is only UX.

- First passkey: only within 15 minutes of a fresh GitHub login, and only
  while no passkey exists. An old or stolen session cannot enroll.
- More passkeys (another device): only from an already verified admin session.
- The step-up cookie `hios_admin` (HttpOnly, Secure, SameSite=Strict) lasts 8 h
  and is bound to the GitHub session; logging out or "Bloquear admin" ends it.
- Lost every passkey: `npx wrangler d1 execute hios-playground --remote --command "DELETE FROM admin_passkeys"`,
  then log in again with GitHub and register a new one within 15 minutes.
