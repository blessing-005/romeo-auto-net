# ROMEO AUTO NET — 2026 Marketplace / PWA / Dealer Operating Console

Final production-review package for the existing `romeo-auto-net` repository. The public marketplace is mobile-first and installable as a Romeo-branded standalone PWA. The staff side is a responsive dealership operating console with live inventory, auctions, enquiries, staff controls, reports, audit history, notifications and content management.

## Current live review state

- 50 published removable preview vehicles, model years 2015–2026
- 2 published auction events / 12 lots
- 0 retained preview/test bids before final packaging
- 16 operational tables enabled for realtime publication
- review pages intentionally use `noindex,nofollow`

## Public product

- vehicle browse/search/filter/sort
- vehicle detail/gallery
- favourites and compare
- vehicle-linked finance calculator and enquiry
- sell/trade-in enquiry
- authenticated live auctions
- Ask Romeo inventory-aware conversational guidance
- customer account
- FAQ and News & Guides
- installable Android/iPhone/desktop-style PWA with Romeo icons and standalone display

## Staff operating console

Open `admin.html`.

- collapsible icon-first sidebar
- live KPIs and charts
- global search
- inventory CRUD and image management
- auction/lot management
- customer, finance and trade-in enquiries
- authorised staff access and roles
- News & Guides management
- banner management
- persistent audit log
- live notifications and notification preferences
- profile initials / optional profile image
- media capacity meter and warnings
- branded PDF reports
- CSV, JSON and Excel-compatible exports

## Build / QA

```powershell
.\BUILD.ps1
.\QA.ps1
.\START_REVIEW.ps1
```

## Deploy / update GitHub Pages

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
Get-ChildItem -Recurse -Filter *.ps1 | Unblock-File
.\DEPLOY.ps1
```

The deploy script rebuilds and reruns QA before updating GitHub Pages.

## Moving to real Romeo stock

1. Sign in with an authorised staff account.
2. Add the genuine vehicle and its official images/details.
3. Verify and publish it.
4. Hide/remove preview inventory when ready.
5. The live marketplace, search, finance linking, favourites, comparison and Ask Romeo read the current inventory rather than requiring a rebuild.

## Important security rule

Only browser-safe project configuration belongs in the frontend. Never commit service-role keys, database passwords or staff passwords.
