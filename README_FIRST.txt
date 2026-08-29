ROMEO AUTO NET — 2026 MARKETPLACE / PWA / STAFF CONTROL

DEPLOY
1. Extract this ZIP.
2. Open the romeo-auto-net folder in VS Code.
3. Open PowerShell in that folder and run:

   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
   Get-ChildItem -Recurse -Filter *.ps1 | Unblock-File
   .\DEPLOY.ps1

STAFF LOGIN
- Open /admin.html after deployment.
- Only emails already authorised in the live backend can become staff.
- On first use, choose "First authorised setup" to create the Auth account for that authorised email.
- No staff password is included in this ZIP.
- Administrators can add/remove staff emails and change editor/admin roles from Staff Control.
- The protected owner staff record cannot be removed or demoted through the admin UI/database policy.

PREVIEW INVENTORY
- Live Supabase currently contains 50 published preview vehicles across model years 2015–2026.
- Preview inventory is separated by the internal demo_seed flag.
- Load real Romeo stock from Staff Control, then use "Hide preview stock" or disable Preview inventory mode.

AUCTIONS
- The included auction events and bids are for private product demonstration.
- Do not treat preview bids as legally binding commercial auctions until Romeo approves its final auction terms, bidder verification and payment process.

PWA
- The site is installable with Romeo-branded launcher/touch icons and standalone display on supported devices.

SECURITY
- Frontend files contain only the browser-safe Supabase project configuration.
- Never add a service-role key, database password or staff password to frontend files.
