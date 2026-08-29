# Romeo Auto Net — Live Supabase state

This package is wired to the existing Romeo Auto Net Supabase project.

Implemented live application areas:

- profiles / role-based staff authorization
- vehicles / preview-stock separation
- vehicle images and features
- enquiries, finance enquiries and trade-in enquiries
- favourites schema
- staff_access with admin-only RLS management
- site_settings for preview inventory and auctions
- auctions, auction lots, auction bids and identity-free bid feed
- vehicle-images Storage bucket
- RLS-backed inventory and staff controls
- anti-sniping auction bid validation/update triggers

At final package build, the live database was verified with:

- 50 published preview vehicles
- model-year range 2015–2026
- 2 published preview auction events
- 12 auction lots
- 2 authorised administrator email records
- protected owner administrator enabled
- Supabase security advisor: zero findings after the auction/staff security hardening migration

Do not recreate or reseed the live backend during GitHub Pages deployment.
