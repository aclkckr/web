CLICKCAR SECURITY + UX UPDATE — INSTALLATION

BASELINE
- Website: clickcar-index-fully-wired.html (the current CRM/invoice/vehicle pages baseline supplied in this conversation)
- Worker: clickcar-worker-current.js (the current D1/R2 Worker source available in this conversation)
- This package does not deploy anything to your Cloudflare account.

FILES
- index.html: updated main website
- clickcar-worker.js: Worker with security response headers and persistent D1 login throttling
- 404.html, robots.txt, sitemap.xml, favicon.svg, og-clickcar.svg, site.webmanifest
- privacy.html and terms.html (draft legal pages; review before publishing)
- _headers (Cloudflare static asset security headers)

INSTALL
1. Back up the currently live GitHub index.html and clickcar-r2 Worker script.
2. In the connected GitHub repo aclckkr/web, replace root index.html with this package's index.html. Add all the static files at the repository root: 404.html, robots.txt, sitemap.xml, favicon.svg, og-clickcar.svg, site.webmanifest, privacy.html, terms.html, _headers. Commit to main.
3. In Cloudflare Workers & Pages > clickcar-r2, replace the Worker script with clickcar-worker.js. Preserve existing D1 binding VEHICLES_DB, R2 binding VEHICLE_IMAGES and secrets ADMIN_USERNAME, ADMIN_PASSWORD, TOKEN_SECRET, plus ALLOWED_ORIGINS variable. Do not change bindings or delete tables.
4. Deploy and test login, stock GET/PUT, image upload, customer deals, reviews, Auto Trader sync, leads and finance records.

SECURITY CHANGES IN CODE
- Worker JSON responses include no-store, nosniff, referrer, frame and permissions headers.
- Login has persistent D1 throttling: 8 failed attempts per 15-minute window per source IP; blocked for 15 minutes.
- Lead POST body has a 12 KB bound. Existing SQL uses D1 prepared statements in the reviewed routes.
- _headers applies HSTS and browser security headers to static assets.
- Upload route remains admin-token protected and restricts declared MIME types and 15 MB size.

IMPORTANT LIMITATIONS / REQUIRED ACCOUNT CONFIGURATION
- No native RLS exists in Cloudflare D1. Private leads, customer/deal data and vehicle finance are protected by Worker server-side token checks. Do not expose D1 directly to clients.
- Existing admin password is still checked against ADMIN_PASSWORD as a Cloudflare secret. This patch does not silently migrate it to a password hash. For hashed passwords, configure a PBKDF2/Argon2 credential verifier and rotate to a hash secret in a separate controlled migration. Do not paste passwords into GitHub.
- Existing browser admin session uses sessionStorage + bearer token, not an HttpOnly cookie. HttpOnly cookies require moving API calls to a same-site custom API hostname and changing CSRF/CORS/session handling. This is not safely solved by setting a cookie on the current workers.dev origin.
- Analytics is not installed: no GA4/Matomo ID was supplied. The cookie consent UI stores a choice, but no analytics script is loaded by this package. Add the chosen analytics tag only after consent and configure consent mode.
- Cloudflare Turnstile is not wired because a site key and secret were not supplied. Configure it before relying on public forms against automated abuse.
- Secret purge/rotation cannot be performed from files. Rotate TOKEN_SECRET and admin credentials in Cloudflare after ensuring the current code is backed up; never commit secrets.
- Encryption at rest is handled by Cloudflare platform infrastructure; app-level field encryption requires key management and migration. TLS is enforced by Cloudflare; HSTS is added in _headers.
- sitemap.xml lists core static pages only. Current vehicle URLs are query-string/client-rendered and are not individually enumerated. A dynamic sitemap and server-rendered vehicle pages are required for robust Google Vehicle Ads indexing.
- Vehicle-specific metadata updates client-side after stock loads; social crawlers may not execute this JS. Server-rendered/prerendered vehicle pages are required for dependable per-ad Open Graph and SEO.
- Privacy and Terms pages are drafts. Confirm actual retention periods, processors, legal entity details, complaints contact and regulatory wording with a qualified adviser before publication.

UI INCLUDED
- Cookie choice banner (essential only / accept analytics), persisted preference; no analytics script is included.
- Dark mode toggle, back-to-top button, OG/favicon/manifest, basic dynamic per-vehicle metadata, robots/sitemap/legal/404 assets.
- Existing site already includes sticky header, responsive layout, admin stock search, image upload progress, customer CRM/invoices, lead and finance sections. Existing mobile menus and loading states remain as in baseline; inspect manually after deploy.

TEST CHECKLIST
[ ] Home page loads and stock appears
[ ] Admin login succeeds; 9th failed attempt is rate-limited; valid login resets counter
[ ] Admin session still expires at 30 minutes
[ ] Stock add/edit/delete and Auto Trader sync work
[ ] R2 upload works only with admin token; unsupported MIME and >15 MB rejected
[ ] CRM, invoices, reviews, leads, vehicle finance still work
[ ] Public enquiry creates lead; admin GET requires token
[ ] Privacy/terms/404/robots/sitemap/favicon/OG assets return 200
[ ] Cookie choice persists; dark mode toggles; mobile layout checked at 375px and 768px
[ ] Run OWASP ZAP or equivalent and inspect Cloudflare logs before production sign-off
