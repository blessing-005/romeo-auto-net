# ROMEO AUTO NET — 2026 Marketplace / PWA

Production-review build for the existing `romeo-auto-net` GitHub repository. The public marketplace is mobile-first and installable as a standalone PWA, with live Supabase inventory and a secure staff control centre.

## Current review configuration

- Live Supabase inventory is the primary online data source.
- Review inventory is marked internally with `demo_seed` and can be hidden from the staff Settings page when real Romeo stock is ready.
- Preview auctions demonstrate the auction product flow. They are not a substitute for approved commercial auction terms, bidder verification or payment rules.
- Review pages intentionally use `noindex,nofollow`.

## Marketplace

- Browse/search/filter/sort vehicles
- Vehicle details and galleries
- Saved/favourite cars
- Compare up to three vehicles
- Finance estimator + finance enquiry
- Sell / trade-in enquiry
- Romeo Auctions with authenticated preview bidding and anti-sniping database rules
- Ask Romeo inventory-aware assistant
- Customer account for preview auction participation
- Android/iPhone installable PWA with Romeo icons and standalone display

## Secure staff control

Open `admin.html`.

Authorised staff can manage:

- dashboard and live Johannesburg date/time
- live inventory CRUD
- price, mileage, status and publishing
- vehicle photos, ordering and cover image
- auctions and lots
- customer enquiries
- authorised staff emails and editor/admin roles
- preview-inventory and auction visibility settings

Staff authorization is enforced in Supabase/RLS. Do not hard-code staff passwords or privileged Supabase keys in this repository.

## Build, QA and preview

```powershell
./BUILD.ps1
./QA.ps1
./START_REVIEW.ps1
```

## Deploy / update GitHub Pages

From this project root:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
Get-ChildItem -Recurse -Filter *.ps1 | Unblock-File
./DEPLOY.ps1
```

The deployment script builds and runs QA before updating the existing repository and GitHub Pages configuration.

## Moving from preview stock to real Romeo stock

1. Sign in to Staff Control with an authorised account.
2. Add real vehicles and official photographs.
3. Verify each vehicle is correct and published.
4. Use **Hide preview stock** or switch **Preview inventory mode** off after real stock is ready.
5. Existing real records are not removed by that operation.
