ROMEO AUTO NET — FINAL 2026 MARKETPLACE / PWA / DEALER OPERATING CONSOLE

DEPLOY
1. Extract this ZIP.
2. Open the romeo-auto-net folder in VS Code.
3. Open PowerShell in that folder and run:

   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
   Get-ChildItem -Recurse -Filter *.ps1 | Unblock-File
   .\DEPLOY.ps1

STAFF LOGIN
- Open /admin.html after deployment.
- Only authorised staff emails can receive staff access.
- No staff password is included in this ZIP.
- Administrators can add/remove staff emails and change permitted roles.
- Protected owner access cannot be removed/demoted through normal staff controls.

CURRENT LIVE REVIEW STATE
- 50 published removable preview vehicles, model years 2015–2026.
- 2 published auction events with 12 lots.
- Preview/test auction bids were cleared before final packaging: bidding starts at 0 and changes only when a real accepted bid is stored.
- Realtime publication is enabled for the operational tables used by inventory, auctions, notifications and staff activity.

ADMIN FEATURES
- collapsible icon-first sidebar
- live dashboard KPIs and charts
- global search
- inventory CRUD and image management
- auction management
- enquiries, finance and trade-ins
- staff/access controls
- News & Guides content management
- persistent audit log
- notification centre and preferences
- banner management (up to configured limit; currently 10)
- media-usage meter and capacity warnings
- branded PDF plus CSV / JSON / Excel-compatible exports
- reports and filtered exports
- profile initials/photo presentation

CUSTOMER FEATURES
- live vehicle marketplace
- vehicle galleries, search, filters, favourites and comparison
- vehicle-linked finance calculator and enquiry
- trade-in / sell enquiry
- live auctions with authenticated bidding
- Ask Romeo conversational inventory guidance
- FAQ and News & Guides
- installable Romeo-branded PWA

PWA / BRAND
- Original Romeo Auto Net identity is used for the primary logo family and installed app icon set.
- The PWA uses standalone display on supported devices.

SECURITY
- Frontend files contain only browser-safe project configuration.
- Never add service-role keys, database passwords or staff passwords to frontend files.

QA
- Production build PASS.
- Automated QA PASS: 47 checks, 0 errors.
- Image integrity PASS: 155 files, 0 corrupt.
