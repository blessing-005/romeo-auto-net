(() => {
  'use strict';

  const CFG = {
    url: 'https://eksskdcnregeevvfpoqu.supabase.co',
    key: 'sb_publishable_ZoOuwqysv-V97WcOoZWvNw_zOoV6Zgv',
    bucket: 'vehicle-images',
    phone: '+27659828909',
    whatsapp: '27659828909',
    email: 'Romeo.carnet@gmail.com',
    timezone: 'Africa/Johannesburg'
  };

  const FAV_KEY = 'romeo-favourites-v2';
  const COMPARE_KEY = 'romeo-compare-v1';
  const CUSTOMER_SESSION_KEY = 'romeo-customer-session-v1';
  const money = value => new Intl.NumberFormat('en-ZA', {style:'currency', currency:'ZAR', maximumFractionDigits:0}).format(Number(value || 0));
  const num = value => new Intl.NumberFormat('en-ZA').format(Number(value || 0));
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
  const jsonHeaders = (token, extra={}) => ({apikey:CFG.key,'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {}), ...extra});

  function menu() {
    const button = document.querySelector('.menu-toggle');
    const nav = document.querySelector('#site-nav');
    if (!button || !nav) return;
    button.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
    }));
  }

  function installAppNav() {
    if (document.querySelector('.app-bottom-nav') || document.body.dataset.page === 'admin') return;
    const page = document.body.dataset.page || 'index';
    const nav = document.createElement('nav');
    nav.className = 'app-bottom-nav';
    nav.setAttribute('aria-label', 'App navigation');
    const items = [
      ['index','index.html','⌂','Home'],
      ['inventory','inventory.html','⌕','Search'],
      ['auctions','auctions.html','◈','Auctions'],
      ['favourites','favourites.html','♡','Saved'],
      ['account','account.html','○','Account']
    ];
    nav.innerHTML = items.map(([id,href,icon,label]) => `<a href="${href}" ${page===id?'aria-current="page"':''}><span aria-hidden="true">${icon}</span><b>${label}</b></a>`).join('');
    document.body.append(nav);
  }

  function setOfflineState() {
    const update = () => {
      document.documentElement.dataset.offline = navigator.onLine ? 'false' : 'true';
      const note = document.querySelector('.offline-note');
      if (note) note.textContent = navigator.onLine ? '' : 'You are offline. Showing the latest packaged marketplace state where available.';
    };
    addEventListener('online', update); addEventListener('offline', update); update();
  }

  const favSet = () => new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
  const compareSet = () => new Set(JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]'));
  const saveSet = (key,set) => localStorage.setItem(key, JSON.stringify([...set]));

  const storageUrl = path => `${CFG.url}/storage/v1/object/public/${CFG.bucket}/${path}`;
  const liveLocal = path => path && path.startsWith('live/') ? `assets/inventory/${path.slice(5)}` : '';
  const demoLocal = (v, n='cover') => `assets/demo-vehicles/${encodeURIComponent(v.slug)}/${n}.webp`;

  function vehicleImages(v) {
    const rows = [...(v.images || [])].sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
    if (rows.length) return rows.map(r => ({src:storageUrl(r.storage_path), fallback:liveLocal(r.storage_path), alt:r.alt_text || `${v.year} ${v.make} ${v.model}`}));
    if (v.demo_seed) return [
      {src:demoLocal(v,'cover'), fallback:'', alt:`${v.year} ${v.make} ${v.model} vehicle image`},
      {src:demoLocal(v,'detail'), fallback:'', alt:`${v.year} ${v.make} ${v.model} vehicle detail`}
    ];
    return [{src:'assets/brand/opengraph.jpg',fallback:'',alt:'ROMEO AUTO NET'}];
  }

  function bindImageFallbacks(root=document) {
    root.querySelectorAll('img[data-local-fallback]').forEach(img => {
      if (img.dataset.boundFallback) return;
      img.dataset.boundFallback = '1';
      img.addEventListener('error', () => {
        const fallback = img.dataset.localFallback;
        if (fallback && img.src !== new URL(fallback, location.href).href) img.src = fallback;
      }, {once:true});
    });
  }

  let settingsCache=null;
  async function siteSettings(){
    if(settingsCache)return settingsCache;
    try{const r=await fetch(`${CFG.url}/rest/v1/site_settings?id=eq.1&select=*`,{headers:jsonHeaders()});if(!r.ok)throw 0;settingsCache=(await r.json())[0]||{preview_mode:true,auctions_enabled:true};}
    catch{settingsCache={preview_mode:true,auctions_enabled:true,currency:'ZAR',timezone:CFG.timezone};}
    return settingsCache;
  }

  async function fallbackInventory() {
    try { return await fetch('assets/data/inventory-fallback.json').then(r => r.json()); }
    catch { return []; }
  }

  async function inventory() {
    try {
      const url = `${CFG.url}/rest/v1/vehicles?published=eq.true&select=*,vehicle_images(*),vehicle_features(*)&order=year.desc,make.asc,model.asc`;
      const res = await fetch(url, {headers:jsonHeaders()});
      if (!res.ok) throw new Error(await res.text());
      let data = await res.json();
      if (!data.length) throw new Error('No published inventory');
      const settings=await siteSettings();
      if(settings.preview_mode===false)data=data.filter(v=>!v.demo_seed);
      return data.map(v => ({
        ...v,
        features:[...(v.vehicle_features||[])].sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).map(x=>x.feature),
        images:[...(v.vehicle_images||[])].sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))
      }));
    } catch (error) {
      document.documentElement.dataset.offline = 'true';
      return fallbackInventory();
    }
  }

  function vehicleCard(v) {
    const img = vehicleImages(v)[0];
    const saved = favSet().has(String(v.id));
    const compared = compareSet().has(String(v.id));
    return `<article class="car-card" data-id="${esc(v.id)}">
      <div class="card-actions">
        <button class="fav ${saved?'on':''}" type="button" data-fav="${esc(v.id)}" aria-label="${saved?'Remove from':'Add to'} favourites">${saved?'♥':'♡'}</button>
        <button class="compare-toggle ${compared?'on':''}" type="button" data-compare="${esc(v.id)}" aria-pressed="${compared}">Compare</button>
      </div>
      <a class="car-photo" href="vehicle.html?slug=${encodeURIComponent(v.slug)}">
        <img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} width="960" height="640" loading="lazy" alt="${esc(img.alt)}">
        <span class="availability ${esc(v.status)}">${esc(v.status)}</span>
      </a>
      <div class="car-copy">
        <p class="stock">${esc(v.stock_number || '')}</p>
        <h3><a href="vehicle.html?slug=${encodeURIComponent(v.slug)}">${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</a></h3>
        <p class="variant">${esc(v.variant || '')}</p>
        <strong>${money(v.price)}</strong>
        <dl>
          <div><dt>Mileage</dt><dd>${num(v.mileage)} km</dd></div>
          <div><dt>Transmission</dt><dd>${esc(v.transmission || '—')}</dd></div>
          <div><dt>Fuel</dt><dd>${esc(v.fuel || '—')}</dd></div>
        </dl>
        <a class="view" href="vehicle.html?slug=${encodeURIComponent(v.slug)}">View vehicle →</a>
      </div>
    </article>`;
  }

  function bindCardActions(root=document) {
    bindImageFallbacks(root);
    root.querySelectorAll('[data-fav]').forEach(btn => {
      btn.onclick = e => {
        e.preventDefault();
        const set = favSet(), id=String(btn.dataset.fav);
        set.has(id) ? set.delete(id) : set.add(id); saveSet(FAV_KEY,set);
        btn.classList.toggle('on',set.has(id)); btn.textContent=set.has(id)?'♥':'♡';
        if (document.body.dataset.page==='favourites') renderFavourites();
      };
    });
    root.querySelectorAll('[data-compare]').forEach(btn => {
      btn.onclick = e => {
        e.preventDefault();
        const set=compareSet(), id=String(btn.dataset.compare);
        if (set.has(id)) set.delete(id);
        else if (set.size<3) set.add(id);
        else { showToast('Compare up to three vehicles at a time.'); return; }
        saveSet(COMPARE_KEY,set); btn.classList.toggle('on',set.has(id)); btn.setAttribute('aria-pressed',String(set.has(id))); updateCompareDock();
      };
    });
  }

  function showToast(message) {
    let toast=document.querySelector('.romeo-toast');
    if (!toast) { toast=document.createElement('div'); toast.className='romeo-toast'; toast.setAttribute('role','status'); document.body.append(toast); }
    toast.textContent=message; toast.classList.add('show'); clearTimeout(showToast.t); showToast.t=setTimeout(()=>toast.classList.remove('show'),2600);
  }

  function updateCompareDock() {
    const set=compareSet(); let dock=document.querySelector('.compare-dock');
    if (!set.size) { dock?.remove(); return; }
    if (!dock) { dock=document.createElement('a'); dock.className='compare-dock'; dock.href='compare.html'; document.body.append(dock); }
    dock.innerHTML=`Compare ${set.size} vehicle${set.size===1?'':'s'} <span>→</span>`;
  }

  async function renderHome() {
    const host=document.querySelector('#featured-cars');
    const data=await inventory(); window.__vehicles=data;
    if(host){host.innerHTML=data.filter(v=>v.featured && v.status!=='archived').slice(0,6).map(vehicleCard).join('') || data.slice(0,6).map(vehicleCard).join('');bindCardActions(host);}
    const count=document.querySelector('[data-live-count]'); if(count) count.textContent=String(data.length);
    const makes=document.querySelector('[data-make-count]'); if(makes) makes.textContent=String(new Set(data.map(v=>v.make).filter(Boolean)).size);
    renderHomeBanners(); renderHomeNews();
  }

  async function fetchBanners(){
    try{const r=await fetch(`${CFG.url}/rest/v1/site_banners?active=eq.true&select=*&order=sort_order.asc,created_at.asc`,{headers:jsonHeaders()});if(!r.ok)throw 0;return await r.json()}catch{return []}
  }
  function mediaPublicUrl(path){return path?storageUrl(path):''}
  async function renderHomeBanners(){
    const img=document.querySelector('[data-hero-image]'),dots=document.querySelector('[data-hero-dots]'); if(!img)return;
    const rows=(await fetchBanners()).slice(0,10); if(!rows.length)return;
    let i=0,timer=null;
    const draw=()=>{const b=rows[i];img.classList.add('switching');setTimeout(()=>{img.src=mediaPublicUrl(b.image_path);img.alt=b.alt_text||b.title||'Romeo Auto Net featured vehicle';img.classList.remove('switching')},120);if(dots)dots.innerHTML=rows.map((_,n)=>`<button type="button" ${n===i?'aria-current="true"':''} aria-label="Show banner ${n+1}" data-banner-dot="${n}"></button>`).join('');dots?.querySelectorAll('[data-banner-dot]').forEach(b=>b.onclick=()=>{i=Number(b.dataset.bannerDot);draw();restart()})};
    const restart=()=>{clearInterval(timer);if(rows.length>1)timer=setInterval(()=>{i=(i+1)%rows.length;draw()},6500)};draw();restart();
  }

  async function fetchPosts(){
    const settings=await siteSettings();if(settings.blog_enabled===false)return [];
    try{const r=await fetch(`${CFG.url}/rest/v1/blog_posts?status=eq.published&select=*&order=published_at.desc.nullslast,created_at.desc`,{headers:jsonHeaders()});if(!r.ok)throw 0;return await r.json()}catch{return []}
  }
  function articleCard(a){const image=a.featured_image_path?mediaPublicUrl(a.featured_image_path):'assets/brand/hero-romeo.webp';return `<article class="news-card"><a class="news-image" href="article.html?slug=${encodeURIComponent(a.slug)}"><img src="${esc(image)}" alt="${esc(a.featured_image_alt||a.title)}" loading="lazy"></a><div><span>${esc(a.category||'News')}</span><h3><a href="article.html?slug=${encodeURIComponent(a.slug)}">${esc(a.title)}</a></h3><p>${esc(a.excerpt||'')}</p><small>${esc(a.author_name||'Romeo Auto Net')} · ${esc(new Intl.DateTimeFormat('en-ZA',{dateStyle:'medium',timeZone:CFG.timezone}).format(new Date(a.published_at||a.created_at)))}</small></div></article>`}
  async function renderHomeNews(){const host=document.querySelector('#home-news');if(!host)return;const rows=(await fetchPosts()).slice(0,3);host.innerHTML=rows.length?rows.map(articleCard).join(''):'<div class="empty compact"><p>New guides and updates will appear here when published.</p><a href="news.html">Open News & guides</a></div>'}
  async function renderNews(){const host=document.querySelector('#news-grid');if(!host)return;const rows=await fetchPosts(),search=document.querySelector('#news-search'),cat=document.querySelector('#news-category');const categories=[...new Set(rows.map(x=>x.category).filter(Boolean))].sort();categories.forEach(x=>cat?.add(new Option(x,x)));const draw=()=>{const q=String(search?.value||'').toLowerCase(),c=cat?.value||'';const f=rows.filter(x=>(!c||x.category===c)&&(!q||`${x.title} ${x.excerpt||''} ${x.category||''} ${x.body||''}`.toLowerCase().includes(q)));host.innerHTML=f.length?f.map(articleCard).join(''):'<div class="empty"><h2>No articles found</h2><p>Try another search or category.</p></div>'};search?.addEventListener('input',draw);cat?.addEventListener('change',draw);draw()}
  async function renderArticle(){const host=document.querySelector('#article-root');if(!host)return;const slug=new URLSearchParams(location.search).get('slug'),rows=await fetchPosts(),a=rows.find(x=>x.slug===slug);if(!a){host.innerHTML='<div class="empty"><h1>Article not found</h1><p>This article may no longer be published.</p><a class="button" href="news.html">Browse News & guides</a></div>';return}document.title=`${a.title} | ROMEO AUTO NET`;const image=a.featured_image_path?mediaPublicUrl(a.featured_image_path):'';const body=esc(a.body||'').split(/\n{2,}/).map(x=>`<p>${x.replace(/\n/g,'<br>')}</p>`).join('');host.innerHTML=`<header><p class="eyebrow">${esc(a.category||'News')}</p><h1>${esc(a.title)}</h1><p class="article-meta">${esc(a.author_name||'Romeo Auto Net')} · ${esc(new Intl.DateTimeFormat('en-ZA',{dateStyle:'long',timeZone:CFG.timezone}).format(new Date(a.published_at||a.created_at)))}</p>${a.excerpt?`<p class="article-lead">${esc(a.excerpt)}</p>`:''}</header>${image?`<img class="article-hero" src="${esc(image)}" alt="${esc(a.featured_image_alt||a.title)}">`:''}<div class="article-body">${body}</div><footer class="article-actions"><a class="button ghost" href="news.html">← All articles</a><a class="button gold" href="inventory.html">Browse cars</a></footer>`}

  async function renderInventory() {
    const host=document.querySelector('#inventory-grid'); if(!host) return;
    const data=await inventory(); window.__vehicles=data;
    const form=document.querySelector('#filters');
    const render=()=>{
      const fd=new FormData(form||undefined);
      const q=String(fd.get('q')||'').trim().toLowerCase();
      const make=fd.get('make')||'', trans=fd.get('transmission')||'', fuel=fd.get('fuel')||'', body=fd.get('body_type')||'';
      const minYear=Number(fd.get('min_year')||0), maxMileage=Number(fd.get('max_mileage')||0), maxPrice=Number(fd.get('max_price')||0);
      const sort=fd.get('sort')||'featured';
      let rows=data.filter(v => v.status!=='archived' &&
        (!q || `${v.make} ${v.model} ${v.variant||''} ${v.stock_number||''}`.toLowerCase().includes(q)) &&
        (!make || v.make===make) && (!trans || v.transmission===trans) && (!fuel || v.fuel===fuel) && (!body || v.body_type===body) &&
        (!minYear || Number(v.year)>=minYear) && (!maxMileage || Number(v.mileage)<=maxMileage) && (!maxPrice || Number(v.price)<=maxPrice));
      const sorters={featured:(a,b)=>Number(b.featured)-Number(a.featured)||b.year-a.year,price_asc:(a,b)=>a.price-b.price,price_desc:(a,b)=>b.price-a.price,year_desc:(a,b)=>b.year-a.year,mileage_asc:(a,b)=>a.mileage-b.mileage};
      rows=[...rows].sort(sorters[sort]||sorters.featured);
      host.innerHTML=rows.map(vehicleCard).join('') || '<div class="empty"><h2>No matching vehicles</h2><p>Try widening your filters, or ask Romeo to search the current inventory for you.</p><button class="button" type="button" data-open-assistant>Ask Romeo</button></div>';
      const count=document.querySelector('#result-count'); if(count) count.textContent=`${rows.length} vehicle${rows.length===1?'':'s'}`;
      bindCardActions(host); host.querySelector('[data-open-assistant]')?.addEventListener('click',()=>document.querySelector('.romeo-assistant-toggle')?.click());
    };
    if (form) {
      for (const [name,key] of [['make','make'],['transmission','transmission'],['fuel','fuel'],['body_type','body_type']]) {
        const select=form.elements[name];
        [...new Set(data.map(v=>v[key]).filter(Boolean))].sort().forEach(x=>select.add(new Option(x,x)));
      }
      [...new Set(data.map(v=>Number(v.year)).filter(Boolean))].sort((a,b)=>b-a).forEach(y=>form.elements.min_year.add(new Option(String(y),String(y))));
      const params=new URLSearchParams(location.search); ['q','make','transmission','fuel','body_type','min_year','max_mileage','max_price','sort'].forEach(k=>{if(params.get(k)&&form.elements[k]) form.elements[k].value=params.get(k)});
      form.addEventListener('input',render); form.addEventListener('change',render); form.addEventListener('reset',()=>setTimeout(render));
    }
    render();
  }

  async function renderVehicle() {
    const host=document.querySelector('#vehicle-detail'); if(!host) return;
    const data=await inventory(); const slug=new URLSearchParams(location.search).get('slug'); const v=data.find(x=>x.slug===slug);
    if(!v){host.innerHTML='<div class="empty"><h1>Vehicle not found</h1><a class="button" href="inventory.html">Browse inventory</a></div>';return;}
    document.title=`${v.year} ${v.make} ${v.model} | ROMEO AUTO NET`;
    const imgs=vehicleImages(v),vehicleLabel=`${v.year} ${v.make} ${v.model}${v.variant?` ${v.variant}`:''}`;
    host.innerHTML=`<section class="vehicle-gallery">${imgs.map((img,i)=>`<button data-car-image="${esc(img.src)}" data-car-fallback="${esc(img.fallback||'')}" aria-label="Open image ${i+1}"><img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} alt="${esc(img.alt)}" width="1280" height="820"></button>`).join('')}</section>
      <section class="vehicle-summary">
        <div class="vehicle-meta"><span class="availability ${esc(v.status)}">${esc(v.status)}</span><span>${esc(v.stock_number||'')}</span></div>
        <h1>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</h1><p class="variant">${esc(v.variant||'')}</p><strong class="vehicle-price">${money(v.price)}</strong>
        <dl class="specs"><div><dt>Mileage</dt><dd>${num(v.mileage)} km</dd></div><div><dt>Transmission</dt><dd>${esc(v.transmission||'—')}</dd></div><div><dt>Fuel</dt><dd>${esc(v.fuel||'—')}</dd></div><div><dt>Body</dt><dd>${esc(v.body_type||'—')}</dd></div><div><dt>Colour</dt><dd>${esc(v.colour||'Ask the team')}</dd></div></dl>
        ${v.description?`<p class="vehicle-description">${esc(v.description)}</p>`:''}
        <h2>Highlights</h2><ul class="feature-list">${(v.features||[]).length?(v.features||[]).map(f=>`<li>${esc(f)}</li>`).join(''):'<li>Contact Romeo Auto Net to confirm the latest specification and availability.</li>'}</ul>
        <div class="vehicle-actions"><a class="button" href="https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(`Hello ROMEO AUTO NET, I am interested in ${vehicleLabel} (${v.stock_number}).`)}">WhatsApp</a><a class="button ghost" href="tel:${CFG.phone}">Call</a><a class="button ghost" href="#vehicle-finance">Calculate finance</a></div>
        <section class="vehicle-finance-inline" id="vehicle-finance"><div><p class="eyebrow">MONTHLY ESTIMATE</p><h2>Plan this vehicle.</h2><p>Adjust the figures below for an illustrative estimate.</p></div><form data-inline-finance><label>Vehicle price<input name="price" type="number" min="0" value="${Number(v.price)}" readonly></label><label>Deposit<input name="deposit" type="number" min="0" value="${Math.round(Number(v.price)*0.1)}"></label><label>Term<select name="months"><option value="48">48 months</option><option value="60" selected>60 months</option><option value="72">72 months</option></select></label><label>Illustrative interest rate<input name="interest" type="number" min="0" step="0.1" value="12.5"></label><button class="button gold" type="submit">Calculate</button><div class="finance-result" data-inline-result aria-live="polite"><strong>Ready to calculate</strong><span>Change the deposit or term, then select Calculate.</span></div></form><a class="button ghost finance-continue" href="finance.html?vehicle=${encodeURIComponent(v.stock_number||vehicleLabel)}&vehicle_id=${encodeURIComponent(v.id)}&price=${encodeURIComponent(v.price)}">Continue finance enquiry →</a></section>
      </section>`;
    bindImageFallbacks(host); setupLightbox(); setupInlineFinance(host);
  }

  function financeEstimate(price,deposit,annualPct,months,balloonPct=0){const annual=Math.max(0,Number(annualPct||0))/100,r=annual/12,principal=Math.max(0,Number(price||0)-Number(deposit||0)-(Number(price||0)*(Number(balloonPct||0)/100)));if(!months||principal<=0)return 0;return r?principal*r*Math.pow(1+r,months)/(Math.pow(1+r,months)-1):principal/months}
  function setupInlineFinance(root=document){root.querySelectorAll('[data-inline-finance]').forEach(form=>{form.onsubmit=e=>{e.preventDefault();const fd=new FormData(form),payment=financeEstimate(fd.get('price'),fd.get('deposit'),fd.get('interest'),Number(fd.get('months')||60)),out=form.querySelector('[data-inline-result]');out.innerHTML=`<strong>${money(payment)} p/m*</strong><span>Illustrative estimate over ${Number(fd.get('months')||60)} months. Final terms depend on the finance provider.</span>`}})}

  function setupLightbox() {
    const dialog=document.querySelector('#car-lightbox'); if(!dialog) return;
    const buttons=[...document.querySelectorAll('[data-car-image]')]; let index=0;
    const show=n=>{index=(n+buttons.length)%buttons.length; const b=buttons[index],img=dialog.querySelector('img'); img.src=b.dataset.carImage; img.dataset.localFallback=b.dataset.carFallback||''; bindImageFallbacks(dialog);};
    buttons.forEach((b,i)=>b.onclick=()=>{show(i);dialog.showModal()});
    dialog.querySelector('[data-close]')?.addEventListener('click',()=>dialog.close()); dialog.querySelector('[data-prev]')?.addEventListener('click',()=>show(index-1)); dialog.querySelector('[data-next]')?.addEventListener('click',()=>show(index+1));
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)});
  }

  async function renderFavourites() {
    const host=document.querySelector('#favourite-grid'); if(!host) return;
    const data=await inventory(), ids=favSet(); const rows=data.filter(v=>ids.has(String(v.id)));
    host.innerHTML=rows.length?rows.map(vehicleCard).join(''):'<div class="empty"><h2>No saved cars yet</h2><p>Tap the heart on any vehicle to keep it here on this device.</p><a class="button" href="inventory.html">Browse cars</a></div>';
    bindCardActions(host);
  }

  async function renderCompare() {
    const host=document.querySelector('#compare-grid'); if(!host) return;
    const data=await inventory(), ids=compareSet(), rows=data.filter(v=>ids.has(String(v.id))).slice(0,3);
    if(!rows.length){host.innerHTML='<div class="empty"><h2>No vehicles selected</h2><p>Add up to three cars from Browse Cars to compare them side by side.</p><a class="button" href="inventory.html">Browse cars</a></div>';return;}
    const fields=[['Price',v=>money(v.price)],['Mileage',v=>`${num(v.mileage)} km`],['Transmission',v=>v.transmission],['Fuel',v=>v.fuel],['Body',v=>v.body_type],['Status',v=>v.status]];
    host.innerHTML=`<div class="compare-table"><div class="compare-row head"><div></div>${rows.map(v=>{const img=vehicleImages(v)[0];return `<div><img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} alt="${esc(img.alt)}"><h2>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</h2><a href="vehicle.html?slug=${encodeURIComponent(v.slug)}">View vehicle</a></div>`}).join('')}</div>${fields.map(([label,fn])=>`<div class="compare-row"><strong>${label}</strong>${rows.map(v=>`<span>${esc(fn(v))}</span>`).join('')}</div>`).join('')}</div>`;
    bindImageFallbacks(host);
  }

  async function submitEnquiry(form) {
    const type=form.dataset.table, fd=Object.fromEntries(new FormData(form)); let body;
    if(type==='enquiries') body={name:fd.name,email:fd.email||null,phone:fd.phone,message:[fd.vehicle_interest&&`Vehicle: ${fd.vehicle_interest}`,fd.preferred_contact&&`Preferred contact: ${fd.preferred_contact}`,fd.message].filter(Boolean).join('\n'),enquiry_type:fd.vehicle_interest?'vehicle':'general'};
    else if(type==='finance_enquiries') body={vehicle_id:fd.vehicle_id||null,name:fd.name,email:fd.email||null,phone:fd.phone,monthly_budget:fd.monthly_budget?Number(fd.monthly_budget):null,deposit_amount:fd.deposit_amount?Number(fd.deposit_amount):null,message:[fd.vehicle_interest&&`Vehicle: ${fd.vehicle_interest}`,fd.message].filter(Boolean).join('\n')};
    else body={name:fd.name,email:fd.email||null,phone:fd.phone,vehicle_make:fd.vehicle_make,vehicle_model:fd.vehicle_model,vehicle_year:Number(fd.vehicle_year),mileage:fd.mileage?Number(fd.mileage):null,message:fd.message||null};
    const res=await fetch(`${CFG.url}/rest/v1/${type}`,{method:'POST',headers:jsonHeaders(null,{Prefer:'return=minimal'}),body:JSON.stringify(body)}); if(!res.ok) throw new Error(await res.text());
  }

  function setupForms() {
    document.querySelectorAll('[data-supabase-form]').forEach(form=>form.addEventListener('submit',async e=>{
      e.preventDefault(); const status=form.querySelector('[role=status]'); status.textContent='Sending…';
      try{await submitEnquiry(form);status.textContent='Thank you — your enquiry has been received by Romeo Auto Net.';form.reset();}
      catch{status.textContent='We could not send this enquiry right now. Please use WhatsApp or call the team.';}
    }));
    const params=new URLSearchParams(location.search),paramVehicle=params.get('vehicle'),paramVehicleId=params.get('vehicle_id'); if(paramVehicle){document.querySelectorAll('[name="vehicle_interest"]').forEach(i=>i.value=paramVehicle);} if(paramVehicleId){document.querySelectorAll('[name="vehicle_id"]').forEach(i=>i.value=paramVehicleId);}
  }

  function setupFinanceCalculator() {
    const form=document.querySelector('#finance-calculator'); if(!form) return;
    const out=document.querySelector('#finance-result'),params=new URLSearchParams(location.search);
    if(params.get('price')&&form.elements.price)form.elements.price.value=params.get('price');
    const calc=()=>{const fd=new FormData(form), price=Number(fd.get('price')||0), deposit=Number(fd.get('deposit')||0), months=Number(fd.get('months')||60),payment=financeEstimate(price,deposit,fd.get('interest'),months,fd.get('balloon'));out.innerHTML=price?`<strong>${money(payment)} p/m*</strong><span>Illustrative estimate over ${months} months. Finance remains subject to assessment and approval.</span>`:'<strong>Enter a vehicle price</strong><span>Use this calculator as a planning guide.</span>'};
    form.addEventListener('submit',e=>{e.preventDefault();calc()}); out.innerHTML='<strong>Ready to calculate</strong><span>Adjust the figures, then select Calculate.</span>';
  }

  function customerSession(){try{return JSON.parse(localStorage.getItem(CUSTOMER_SESSION_KEY)||'null')}catch{return null}}
  function saveCustomerSession(data){if(!data){localStorage.removeItem(CUSTOMER_SESSION_KEY);return}if(data.expires_in&&!data.expires_at)data.expires_at=Math.floor(Date.now()/1000)+Number(data.expires_in);localStorage.setItem(CUSTOMER_SESSION_KEY,JSON.stringify(data));}
  async function auth(mode,email,password){
    const url=mode==='signup'?`${CFG.url}/auth/v1/signup`:`${CFG.url}/auth/v1/token?grant_type=password`;
    const res=await fetch(url,{method:'POST',headers:jsonHeaders(),body:JSON.stringify({email,password})}); const data=await res.json(); if(!res.ok) throw new Error(data.msg||data.error_description||data.message||'Authentication failed'); return data;
  }
  async function validSession(){
    let s=customerSession(); if(!s?.access_token)return null;
    if((s.expires_at||0)>Math.floor(Date.now()/1000)+60)return s;
    if(!s.refresh_token)return null;
    try{const r=await fetch(`${CFG.url}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:jsonHeaders(),body:JSON.stringify({refresh_token:s.refresh_token})});const d=await r.json();if(!r.ok)throw 0;saveCustomerSession(d);return d}catch{saveCustomerSession(null);return null}
  }

  async function setupAccount() {
    const root=document.querySelector('#account-root'); if(!root) return;
    const session=await validSession();
    if(session){root.innerHTML=`<section class="account-card"><p class="eyebrow">Your Romeo account</p><h1>Signed in</h1><p>${esc(session.user?.email||'')}</p><div class="account-actions"><a class="button" href="auctions.html">Open auctions</a><a class="button ghost" href="favourites.html">Saved cars</a><button class="button ghost" data-account-signout>Sign out</button></div></section>`;root.querySelector('[data-account-signout]').onclick=()=>{saveCustomerSession(null);location.reload()};return;}
    root.innerHTML=`<section class="account-card"><p class="eyebrow">Customer account</p><h1>Sign in to bid and save your journey</h1><p>Create an account to participate in auctions and keep your buying journey together.</p><form data-customer-auth data-mode="login"><label>Email<input type="email" name="email" required autocomplete="username"></label><label>Password<input type="password" name="password" minlength="8" required autocomplete="current-password"></label><button class="button">Sign in</button><p role="status"></p></form><button class="text-button" data-customer-toggle>Create an account</button></section>`;
    const form=root.querySelector('form'),toggle=root.querySelector('[data-customer-toggle]');
    toggle.onclick=()=>{form.dataset.mode=form.dataset.mode==='signup'?'login':'signup';form.querySelector('button').textContent=form.dataset.mode==='signup'?'Create account':'Sign in';toggle.textContent=form.dataset.mode==='signup'?'Back to sign in':'Create an account';};
    form.onsubmit=async e=>{e.preventDefault();const status=form.querySelector('[role=status]');status.textContent='Working securely…';try{const d=await auth(form.dataset.mode,form.email.value,form.password.value);if(d.access_token){saveCustomerSession(d);location.reload()}else status.textContent='Check your email to complete account setup.'}catch(err){status.textContent=err.message}};
  }

  async function fetchAuctions(){
    const settings=await siteSettings();
    if(settings.auctions_enabled===false)return [];
    const res=await fetch(`${CFG.url}/rest/v1/auctions?published=eq.true&select=*,auction_lots(*,vehicle:vehicles(*,vehicle_images(*)))&order=starts_at.asc`,{headers:jsonHeaders()}); if(!res.ok)throw new Error(await res.text()); return res.json();
  }
  function countdown(end){const ms=new Date(end).getTime()-Date.now();if(ms<=0)return'Closed';const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000);return`${d?d+'d ':''}${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
  function auctionState(a){const now=Date.now(),start=new Date(a.starts_at).getTime(),end=new Date(a.ends_at).getTime();return now<start?'upcoming':now<end?'live':'ended'}

  async function renderAuctions(){
    const root=document.querySelector('#auction-root'); if(!root)return;
    try{
      const auctions=await fetchAuctions(); window.__auctions=auctions;
      if(!auctions.length){root.innerHTML='<div class="empty"><h2>No auctions are scheduled</h2><p>Browse the main inventory or check back for upcoming Romeo auction events.</p><a class="button" href="inventory.html">Browse cars</a></div>';return;}
      root.innerHTML=auctions.map(a=>`<section class="auction-event" data-auction="${a.id}"><header><div><p class="eyebrow">${auctionState(a)} auction</p><h2>${esc(a.title)}</h2><p>${esc(a.description||'')}</p></div><div class="auction-clock"><span>${auctionState(a)==='upcoming'?'Starts in':'Time remaining'}</span><strong data-countdown="${esc(auctionState(a)==='upcoming'?a.starts_at:a.ends_at)}">${countdown(auctionState(a)==='upcoming'?a.starts_at:a.ends_at)}</strong></div></header><div class="auction-lots">${[...(a.auction_lots||[])].sort((x,y)=>x.lot_number-y.lot_number).map(l=>{const v=l.vehicle||{},img=vehicleImages({...v,images:v.vehicle_images||[]})[0];const current=Number(l.current_bid||l.starting_bid||0);return `<article class="auction-lot"><a href="vehicle.html?slug=${encodeURIComponent(v.slug||'')}"><img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} alt="${esc(img.alt)}"><span>Lot ${l.lot_number}</span></a><div><h3>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</h3><p>${esc(v.variant||'')}</p><div class="bid-price"><span>${l.bid_count?'Current bid':'Starting bid'}</span><strong>${money(current)}</strong><small>${l.bid_count||0} bid${Number(l.bid_count)===1?'':'s'}</small></div>${auctionState(a)==='live'?`<form class="bid-form" data-lot="${l.id}" data-min="${current+Number(a.bid_increment)}"><label>Bid amount<input type="number" name="amount" min="${current+Number(a.bid_increment)}" step="${a.bid_increment}" value="${current+Number(a.bid_increment)}"></label><button class="button" type="submit">Place bid</button><p role="status"></p></form>`:'<p class="auction-status">Bidding is not open right now.</p>'}</div></article>`}).join('')}</div></section>`).join('');
      bindImageFallbacks(root);
      root.querySelectorAll('.bid-form').forEach(form=>form.onsubmit=async e=>{e.preventDefault();const status=form.querySelector('[role=status]'),session=await validSession();if(!session){status.innerHTML='Please <a href="account.html">sign in or create an account</a> to bid.';return}status.textContent='Submitting bid…';try{const body={lot_id:form.dataset.lot,bidder_id:session.user.id,amount:Number(form.amount.value)};const res=await fetch(`${CFG.url}/rest/v1/auction_bids`,{method:'POST',headers:jsonHeaders(session.access_token,{Prefer:'return=minimal'}),body:JSON.stringify(body)});if(!res.ok)throw new Error(await res.text());status.textContent='Bid accepted. The live auction has been updated.';setTimeout(()=>renderAuctions(),700)}catch(err){status.textContent=`Bid not accepted: ${String(err.message).replace(/[{}\[\]"]/g,'')}`}});
      clearInterval(renderAuctions.timer); renderAuctions.timer=setInterval(()=>root.querySelectorAll('[data-countdown]').forEach(el=>el.textContent=countdown(el.dataset.countdown)),1000);
    }catch(err){root.innerHTML='<div class="empty"><h2>Auctions could not load</h2><p>Please try again or browse the main inventory.</p><a class="button" href="inventory.html">Browse cars</a></div>'}
  }

  function parseBudget(text){const m=text.match(/(?:under|below|less than|up to|max|budget(?: of)?|around|about)\s*(?:r|zar)?\s*([\d,.]+)\s*([km])?/i);if(!m)return null;let n=Number(m[1].replace(/,/g,''));if(m[2]?.toLowerCase()==='k')n*=1000;if(m[2]?.toLowerCase()==='m')n*=1000000;return n}
  function assistantMatches(q,data,context={}){
    const text=q.toLowerCase(); let rows=data.filter(v=>v.status!=='archived'); const criteria={...(context.criteria||{})};
    const budget=parseBudget(text);if(budget)criteria.maxPrice=budget;
    const year=text.match(/(?:from|newer than|after|at least)\s*(20\d{2})/);if(year)criteria.minYear=Number(year[1]);
    const mileage=text.match(/(?:under|below|max(?:imum)?|less than)\s*([\d,.]+)\s*(?:km|kilomet)/);if(mileage)criteria.maxMileage=Number(mileage[1].replace(/,/g,''));
    const make=[...new Set(data.map(v=>v.make).filter(Boolean))].find(m=>text.includes(m.toLowerCase()));if(make)criteria.make=make;
    if(/automatic|auto\b|cvt|dct/.test(text))criteria.transmission='Automatic';if(/manual/.test(text))criteria.transmission='Manual';if(/diesel/.test(text))criteria.fuel='Diesel';if(/petrol/.test(text))criteria.fuel='Petrol';
    for(const type of ['suv','sedan','hatchback','mpv','bakkie'])if(text.includes(type))criteria.body=type;
    // Follow-up language can loosen or alter the previous search naturally.
    if(/cheaper|lower price/.test(text)&&context.rows?.length){rows=[...context.rows].sort((a,b)=>a.price-b.price);return{rows,criteria}}
    if(/newer/.test(text)&&context.rows?.length){rows=[...context.rows].sort((a,b)=>b.year-a.year);return{rows,criteria}}
    if(/lower mileage|less mileage/.test(text)&&context.rows?.length){rows=[...context.rows].sort((a,b)=>a.mileage-b.mileage);return{rows,criteria}}
    if(criteria.maxPrice)rows=rows.filter(v=>Number(v.price)<=criteria.maxPrice);if(criteria.minYear)rows=rows.filter(v=>Number(v.year)>=criteria.minYear);if(criteria.maxMileage)rows=rows.filter(v=>Number(v.mileage)<=criteria.maxMileage);if(criteria.make)rows=rows.filter(v=>v.make===criteria.make);if(criteria.transmission==='Automatic')rows=rows.filter(v=>/automatic|cvt|dct/i.test(`${v.transmission} ${v.variant||''}`));if(criteria.transmission==='Manual')rows=rows.filter(v=>/manual/i.test(v.transmission));if(criteria.fuel)rows=rows.filter(v=>String(v.fuel).toLowerCase()===criteria.fuel.toLowerCase());if(criteria.body)rows=rows.filter(v=>String(v.body_type).toLowerCase()===criteria.body);
    return{rows,criteria};
  }
  function assistantReply(q,data,context={}){
    const text=q.trim().toLowerCase(); if(!text)return{text:'Tell me what matters most — budget, make, transmission, body style, year or mileage — and I’ll narrow the current vehicles for you.',context};
    if(/^(hi|hello|hey|howzit|good (morning|afternoon|evening)|dumela|sawubona)\b/.test(text))return{text:'Hello. What kind of vehicle can I help you find today? You can give me a budget, preferred make, body style or transmission.',context};
    if(/thank|thanks/.test(text))return{text:'You’re welcome. I can keep narrowing the options, compare vehicles, check finance estimates or take you to the current auctions.',context};
    if(/auction|bid/.test(text))return{text:'You can view scheduled Romeo auctions, watch the live countdown and place a bid when an event is open and you are signed in.',link:'auctions.html',label:'Open auctions',context};
    if(/contact|phone|call|whatsapp|email|reach/.test(text))return{text:`You can call or WhatsApp Romeo Auto Net on +27 65 982 8909, or email ${CFG.email}.`,context};
    if(/finance|monthly payment|instalment|credit/.test(text)){const current=context.currentVehicle||context.rows?.[0];return{text:current?`I can help you estimate the monthly payment for the ${current.year} ${current.make} ${current.model}. The calculator is illustrative and final finance remains subject to approval.`:'Use the finance calculator to estimate a monthly instalment, then send the Romeo team an enquiry for the vehicle you want.',link:current?`finance.html?vehicle=${encodeURIComponent(current.stock_number||current.slug)}&vehicle_id=${encodeURIComponent(current.id)}&price=${encodeURIComponent(current.price)}`:'finance.html',label:'Calculate finance',context};}
    if(/trade|sell my car|sell a car/.test(text))return{text:'Tell the Romeo team about the vehicle you want to sell or trade in, and they can contact you about the next step.',link:'trade-in.html',label:'Sell or trade in',context};
    if(/cheapest|lowest price|most affordable/.test(text)&&!context.rows?.length){const rows=[...data].sort((a,b)=>a.price-b.price);return rows.length?{text:`The lowest-priced vehicle currently listed is the ${rows[0].year} ${rows[0].make} ${rows[0].model} at ${money(rows[0].price)}.`,cars:rows.slice(0,3),context:{...context,rows:rows.slice(0,10),currentVehicle:rows[0]}}:{text:'There are no published vehicles at the moment. You can still contact the Romeo team with what you are looking for.',context};}
    const matched=assistantMatches(text,data,context),rows=matched.rows;const hasFilter=Object.keys(matched.criteria||{}).length>0||/(cheaper|newer|lower mileage)/.test(text);
    if(/what (cars|vehicles)|available|show me|inventory|stock|what do you have/.test(text)&&!hasFilter)return{text:`There ${data.length===1?'is':'are'} ${data.length} vehicle${data.length===1?'':'s'} currently listed. Here are a few to start with.`,cars:data.slice(0,5),link:'inventory.html',label:'Browse all cars',context:{...context,rows:data.slice(0,10),criteria:{}}};
    if(hasFilter){if(rows.length)return{text:`I found ${rows.length} matching vehicle${rows.length===1?'':'s'}. ${rows.length>5?'Here are the first five.':''}`.trim(),cars:rows.slice(0,5),link:'inventory.html',label:'Browse cars',context:{...context,rows:rows.slice(0,15),criteria:matched.criteria,currentVehicle:rows[0]}};const all=[...data].filter(v=>v.status!=='archived').sort((a,b)=>Math.abs(Number(a.price)-(matched.criteria.maxPrice||Number(a.price)))-Math.abs(Number(b.price)-(matched.criteria.maxPrice||Number(b.price))));return{text:'I could not find an exact match right now. These are the closest available options, or you can change one detail such as budget, make or body style.',cars:all.slice(0,3),link:'contact.html',label:'Ask the Romeo team',context:{...context,rows:all.slice(0,10),criteria:matched.criteria,currentVehicle:all[0]}};}
    return{text:'I can help with the vehicles currently listed, monthly estimates, auctions, selling or trading in, saved cars and contacting the Romeo team. Tell me what you want to do next.',context};
  }

  async function setupAssistant(){
    if(document.querySelector('.romeo-assistant-toggle')||document.body.dataset.page==='admin')return;
    const HISTORY_KEY='romeo-assistant-history-v3';let history=[];try{history=JSON.parse(sessionStorage.getItem(HISTORY_KEY)||'[]')}catch{}let context={};
    const toggle=document.createElement('button');toggle.type='button';toggle.className='romeo-assistant-toggle';toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<span aria-hidden="true">RA</span><b>Ask Romeo</b>';
    const panel=document.createElement('section');panel.className='romeo-assistant';panel.hidden=true;panel.setAttribute('aria-label','Ask Romeo');panel.innerHTML=`<div class="assistant-head"><div><small>ROMEO AUTO NET</small><h2>Ask Romeo</h2></div><div><button type="button" data-assistant-new title="New conversation">＋</button><button type="button" data-assistant-close aria-label="Close assistant">×</button></div></div><div class="assistant-log" aria-live="polite"></div><div class="assistant-chips"><button>Cheapest car</button><button>Automatic SUVs</button><button>Cars under R250,000</button><button>Auctions</button></div><form class="assistant-form"><label class="sr-only" for="assistant-q">Ask Romeo</label><input id="assistant-q" name="q" autocomplete="off" placeholder="Ask about cars, finance or auctions…"><button>Send</button></form>`;
    document.body.append(toggle,panel); let data=null; const log=panel.querySelector('.assistant-log');
    const save=()=>sessionStorage.setItem(HISTORY_KEY,JSON.stringify(history.slice(-40)));
    const add=(cls,html,store=true)=>{const d=document.createElement('div');d.className=`assistant-message ${cls}`;d.innerHTML=html;log.append(d);log.scrollTop=log.scrollHeight;if(store){history.push({cls,html});save()}};
    const welcome=()=>add('bot','<p>Hello. I can help you find a car, narrow a budget, compare options, estimate finance or check the current auctions.</p>',true);
    if(history.length)history.forEach(x=>add(x.cls,x.html,false));else welcome();
    const pageSlug=new URLSearchParams(location.search).get('slug');
    const ask=async q=>{add('user',esc(q));if(!data){const wait=document.createElement('div');wait.className='assistant-message bot thinking';wait.textContent='Checking current vehicles…';log.append(wait);data=await inventory();wait.remove();if(pageSlug)context.currentVehicle=data.find(v=>v.slug===pageSlug)||null}const r=assistantReply(q,data,context);context=r.context||context;let html=`<p>${esc(r.text)}</p>`;if(r.cars?.length)html+=`<div class="assistant-cars">${r.cars.map(v=>{const img=vehicleImages(v)[0];return `<article><a href="vehicle.html?slug=${encodeURIComponent(v.slug)}"><img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} alt="${esc(img.alt)}"><span>${esc(v.year)} ${esc(v.make)}</span><b>${esc(v.model)}</b><strong>${money(v.price)}</strong></a><div><a href="vehicle.html?slug=${encodeURIComponent(v.slug)}">View</a><a href="finance.html?vehicle=${encodeURIComponent(v.stock_number||v.slug)}&vehicle_id=${encodeURIComponent(v.id)}&price=${encodeURIComponent(v.price)}">Finance</a></div></article>`}).join('')}</div>`;if(r.link)html+=`<a class="assistant-link" href="${r.link}">${esc(r.label||'Open')}</a>`;html+='<p class="assistant-followup">You can keep asking — I’ll use what we have already discussed.</p>';add('bot',html);bindImageFallbacks(log)};
    toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('input').focus()};panel.querySelector('[data-assistant-close]').onclick=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false')};panel.querySelector('[data-assistant-new]').onclick=()=>{history=[];context={};save();log.innerHTML='';welcome();panel.querySelector('input').focus()};panel.querySelector('.assistant-form').onsubmit=e=>{e.preventDefault();const q=e.currentTarget.q.value.trim();if(q){e.currentTarget.q.value='';ask(q)}};panel.querySelectorAll('.assistant-chips button').forEach(b=>b.onclick=()=>ask(b.textContent));
  }

  function setupAuctionRealtime(){
    if(document.body.dataset.page!=='auctions')return;let ws=null,refreshTimer=null,poll=null;const refresh=()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>renderAuctions(),250)};
    try{ws=new WebSocket(`${CFG.url.replace('https://','wss://')}/realtime/v1/websocket?apikey=${encodeURIComponent(CFG.key)}&vsn=1.0.0`);ws.onopen=()=>{ws.send(JSON.stringify({topic:'realtime:public:auction_lots',event:'phx_join',payload:{config:{broadcast:{self:false},presence:{enabled:false},postgres_changes:[{event:'*',schema:'public',table:'auction_lots'}]}},ref:'public-auction-lots'}))};ws.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.event==='postgres_changes')refresh()}catch{}}}catch{}
    poll=setInterval(()=>{if(document.visibilityState==='visible')refresh()},10000);addEventListener('beforeunload',()=>{clearInterval(poll);try{ws?.close()}catch{}});
  }

  menu(); setOfflineState(); installAppNav(); updateCompareDock(); setupForms(); setupFinanceCalculator();
  renderHome(); renderInventory(); renderVehicle(); renderFavourites(); renderCompare(); renderAuctions(); setupAccount(); setupAssistant(); renderNews(); renderArticle(); setupAuctionRealtime();
})();
