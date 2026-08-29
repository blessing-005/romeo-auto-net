from pathlib import Path
import json,re,sys
root=Path(__file__).resolve().parents[1]; site=root/'docs'
required=[
 'index.html','inventory.html','vehicle.html','favourites.html','finance.html','trade-in.html','contact.html','about.html',
 'auctions.html','account.html','compare.html','news.html','article.html','faq.html','admin.html','manifest.webmanifest','sw.js',
 'assets/css/styles.css','assets/js/site.js','assets/js/admin-app.js','assets/js/pwa.js','assets/data/inventory-fallback.json',
 'assets/brand/logo-primary.svg','assets/brand/logo-light.svg','assets/brand/logo-original-clean.png','assets/brand/hero-romeo.webp','favicon.svg','favicon.ico','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png'
]
errors=[f'missing {x}' for x in required if not (site/x).exists()]
for f in site.rglob('*.html'):
 s=f.read_text(encoding='utf-8')
 if 'noindex,nofollow' not in s: errors.append(f'{f.name}: review robots missing')
 for attr in re.findall(r'(?:src|href)="([^"]+)"',s):
  if attr.startswith(('http:','https:','mailto:','tel:','#','data:')): continue
  target=(f.parent/attr.split('?',1)[0].split('#',1)[0]).resolve()
  if attr and not target.exists(): errors.append(f'{f.name}: broken path {attr}')
 if any(x in s.lower() for x in ['supplied material','source-of-truth','according to our research']): errors.append(f'{f.name}: internal wording')

manifest=json.loads((site/'manifest.webmanifest').read_text(encoding='utf-8')) if (site/'manifest.webmanifest').exists() else {}
if manifest.get('display')!='standalone': errors.append('manifest: standalone display missing')
icons=manifest.get('icons',[])
for size in ('192x192','512x512'):
 if not any(i.get('sizes')==size for i in icons): errors.append(f'manifest: {size} icon missing')
if not any('maskable' in i.get('purpose','') for i in icons): errors.append('manifest: maskable icon missing')

js=(site/'assets/js/site.js').read_text(encoding='utf-8') if (site/'assets/js/site.js').exists() else ''
admin=(site/'assets/js/admin-app.js').read_text(encoding='utf-8') if (site/'assets/js/admin-app.js').exists() else ''
css=(site/'assets/css/styles.css').read_text(encoding='utf-8') if (site/'assets/css/styles.css').exists() else ''
for token,label in [
 ('auction_bids','auction bidding'),('Ask Romeo','assistant'),('compare.html','vehicle comparison'),('demo_seed','preview stock separation'),('site_settings','live marketplace settings')]:
 if token not in js: errors.append(f'site.js: {label} missing')
for token,label in [
 ('staff_access','staff management'),('data-live-time','live date/time'),('auction_lots','auction admin'),('vehicle-images','storage upload'),('demo_seed','preview stock control')]:
 if token not in admin: errors.append(f'admin-app.js: {label} missing')
for token,label in [('.app-bottom-nav','mobile app navigation'),('.admin-sidebar','admin sidebar'),('.market-hero','modern marketplace hero'),('.auction-lot','auction presentation')]:
 if token not in css: errors.append(f'styles.css: {label} missing')

# Verify the 36 newly added preview vehicle image pairs are packaged.
demo=site/'assets/demo-vehicles'
if not demo.exists(): errors.append('demo vehicle media missing')
else:
 pairs=0
 for d in demo.iterdir():
  if d.is_dir() and (d/'cover.webp').exists() and (d/'detail.webp').exists(): pairs+=1
 if pairs<36: errors.append(f'demo vehicle media pairs: expected >=36, found {pairs}')

# 2026 refinement acceptance markers.
for token,label in [
 ('renderHomeBanners','live homepage banners'),('renderNews','public news'),('renderArticle','public article pages'),('setupAuctionRealtime','live auction refresh'),
 ('data-inline-finance','vehicle-level finance calculator'),('Place bid','customer auction wording'),('assistant-followup','continuous Ask Romeo conversation')]:
 if token not in js: errors.append(f'site.js: {label} missing')
for token,label in [
 ('notification_preferences','notification controls'),('audit_logs','persistent audit log'),('site_banners','banner management'),('blog_posts','content management'),
 ('downloadPDF','branded PDF export'),('downloadCSV','CSV export'),('downloadXLS','Excel-compatible export'),('data-global-search','global search'),('profile_photo','profile photo upload')]:
 if token not in admin: errors.append(f'admin-app.js: {label} missing')
for page in ('index.html','auctions.html','account.html','news.html','faq.html'):
 text=(site/page).read_text(encoding='utf-8').lower()
 for forbidden in ('preview auction','preview bidding','live supabase catalogue'):
  if forbidden in text: errors.append(f'{page}: internal customer wording {forbidden!r}')
finance=(site/'finance.html').read_text(encoding='utf-8')
if 'data-finance-calc' not in finance or '>Calculate<' not in finance: errors.append('finance.html: Calculate control missing')
if 'news.html' not in (site/'sw.js').read_text(encoding='utf-8') or 'faq.html' not in (site/'sw.js').read_text(encoding='utf-8'): errors.append('sw.js: new public pages not cached')

result={'project':root.name,'status':'PASS' if not errors else 'FAIL','checks':len(required)+len(list(site.rglob('*.html'))),'errors':errors}
(root/'qa').mkdir(exist_ok=True);(root/'qa'/'QA_RESULTS.json').write_text(json.dumps(result,indent=2)+'\n', encoding='utf-8')
print(json.dumps(result,indent=2));sys.exit(1 if errors else 0)
