# Romeo Auto Net — Live backend state

This package is wired to the existing Romeo Auto Net backend.

Implemented live application areas:

- profiles and role-based staff authorization
- vehicles / removable preview-stock separation
- vehicle images and features
- enquiries, finance enquiries and trade-in enquiries
- favourites
- staff access management
- marketplace settings
- auctions, auction lots, auction bids and identity-free public bid feed
- persistent audit logs and staff notifications
- notification preferences / reads
- homepage banners
- News & Guides content
- vehicle image storage
- RLS-backed customer/staff access controls
- server-authoritative auction bid validation and anti-sniping rules
- realtime publication for 16 operational tables used by marketplace/admin live updates

Verified immediately before final packaging on 2026-08-29:

- 50 published removable preview vehicles
- model-year range 2015–2026
- 2 published preview auction events
- 12 auction lots
- 0 preview/test bids retained
- total auction lot bid count: 0
- 2 authorised staff records
- realtime publication: 16 operational tables
- production build: PASS
- automated QA: PASS, 47 checks, 0 errors
- image integrity: PASS, 155 files, 0 corrupt

The test bids used during functional auction validation were removed before packaging, so bid activity begins at zero and can only increase through actual accepted bid records.

Security advisor note: the database/RLS hardening is intact. The current project-level advisor has one Auth best-practice warning: leaked-password protection is disabled in the authentication configuration. This is an account-security setting, not an exposed privileged frontend key or an RLS failure.

Do not recreate or reseed the live backend during GitHub Pages deployment.
