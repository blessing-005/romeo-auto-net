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
      {src:demoLocal(v,'cover'), fallback:'', alt:`Illustrative preview photograph for ${v.year} ${v.make} ${v.model}`},
      {src:demoLocal(v,'detail'), fallback:'', alt:`Illustrative preview detail for ${v.year} ${v.make} ${v.model}`}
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
        ${v.demo_seed?'<span class="preview-stock">Preview stock</span>':''}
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
    if (!host) return;
    const data=await inventory(); window.__vehicles=data;
    host.innerHTML=data.filter(v=>v.featured && v.status!=='archived').slice(0,6).map(vehicleCard).join('') || data.slice(0,6).map(vehicleCard).join('');
    bindCardActions(host);
    const count=document.querySelector('[data-live-count]'); if(count) count.textContent=String(data.length);
    const makes=document.querySelector('[data-make-count]'); if(makes) makes.textContent=String(new Set(data.map(v=>v.make)).size);
  }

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
    const data=await inventory(); const slug=new URLSearchParams(location.search).get('slug'); const v=data.find(x=>x.slug===slug)||data[0];
    if(!v){host.innerHTML='<div class="empty"><h1>Vehicle not found</h1><a class="button" href="inventory.html">Browse inventory</a></div>';return;}
    document.title=`${v.year} ${v.make} ${v.model} | ROMEO AUTO NET`;
    const imgs=vehicleImages(v);
    host.innerHTML=`<section class="vehicle-gallery">${imgs.map((img,i)=>`<button data-car-image="${esc(img.src)}" data-car-fallback="${esc(img.fallback||'')}" aria-label="Open image ${i+1}"><img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} alt="${esc(img.alt)}" width="1280" height="820"></button>`).join('')}</section>
      <section class="vehicle-summary">
        <div class="vehicle-meta"><span class="availability ${esc(v.status)}">${esc(v.status)}</span>${v.demo_seed?'<span class="preview-stock inline">Preview inventory</span>':''}<span>${esc(v.stock_number||'')}</span></div>
        <h1>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</h1><p class="variant">${esc(v.variant||'')}</p><strong class="vehicle-price">${money(v.price)}</strong>
        ${v.demo_seed?'<p class="preview-note">This vehicle is part of the private platform preview. Romeo can replace it with current official stock from the staff dashboard.</p>':''}
        <dl class="specs"><div><dt>Mileage</dt><dd>${num(v.mileage)} km</dd></div><div><dt>Transmission</dt><dd>${esc(v.transmission||'—')}</dd></div><div><dt>Fuel</dt><dd>${esc(v.fuel||'—')}</dd></div><div><dt>Body</dt><dd>${esc(v.body_type||'—')}</dd></div><div><dt>Colour</dt><dd>${esc(v.colour||'Ask the team')}</dd></div></dl>
        ${v.description?`<p class="vehicle-description">${esc(v.description)}</p>`:''}
        <h2>Highlights</h2><ul class="feature-list">${(v.features||[]).length?(v.features||[]).map(f=>`<li>${esc(f)}</li>`).join(''):'<li>Contact Romeo Auto Net to confirm the latest specification and availability.</li>'}</ul>
        <div class="vehicle-actions"><a class="button" href="https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(`Hello ROMEO AUTO NET, I am interested in ${v.year} ${v.make} ${v.model} (${v.stock_number}).`)}">WhatsApp</a><a class="button ghost" href="tel:${CFG.phone}">Call</a><a class="button ghost" href="finance.html?vehicle=${encodeURIComponent(v.stock_number||v.slug)}">Finance enquiry</a></div>
      </section>`;
    bindImageFallbacks(host); setupLightbox();
  }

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
    else if(type==='finance_enquiries') body={name:fd.name,email:fd.email||null,phone:fd.phone,monthly_budget:fd.monthly_budget?Number(fd.monthly_budget):null,message:[fd.vehicle_interest&&`Vehicle: ${fd.vehicle_interest}`,fd.message].filter(Boolean).join('\n')};
    else body={name:fd.name,email:fd.email||null,phone:fd.phone,vehicle_make:fd.vehicle_make,vehicle_model:fd.vehicle_model,vehicle_year:Number(fd.vehicle_year),mileage:fd.mileage?Number(fd.mileage):null,message:fd.message||null};
    const res=await fetch(`${CFG.url}/rest/v1/${type}`,{method:'POST',headers:jsonHeaders(null,{Prefer:'return=minimal'}),body:JSON.stringify(body)}); if(!res.ok) throw new Error(await res.text());
  }

  function setupForms() {
    document.querySelectorAll('[data-supabase-form]').forEach(form=>form.addEventListener('submit',async e=>{
      e.preventDefault(); const status=form.querySelector('[role=status]'); status.textContent='Sending…';
      try{await submitEnquiry(form);status.textContent='Thank you — your enquiry has been received by Romeo Auto Net.';form.reset();}
      catch{status.textContent='We could not send this enquiry right now. Please use WhatsApp or call the team.';}
    }));
    const paramVehicle=new URLSearchParams(location.search).get('vehicle'); if(paramVehicle){document.querySelectorAll('[name="vehicle_interest"]').forEach(i=>i.value=paramVehicle);}
  }

  function setupFinanceCalculator() {
    const form=document.querySelector('#finance-calculator'); if(!form) return;
    const out=document.querySelector('#finance-result');
    const calc=()=>{
      const fd=new FormData(form), price=Number(fd.get('price')||0), deposit=Number(fd.get('deposit')||0), annual=Number(fd.get('interest')||10.5)/100, months=Number(fd.get('months')||72), balloonPct=Number(fd.get('balloon')||0)/100;
      const principal=Math.max(0,price-deposit-(price*balloonPct)), r=annual/12; const payment=r?principal*r*Math.pow(1+r,months)/(Math.pow(1+r,months)-1):principal/months;
      out.innerHTML=price?`<strong>${money(payment)} p/m*</strong><span>Estimated instalment over ${months} months</span>`:'<strong>Enter a vehicle price</strong><span>Use this calculator as a planning guide.</span>';
    };
    form.addEventListener('input',calc); calc();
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
    root.innerHTML=`<section class="account-card"><p class="eyebrow">Customer account</p><h1>Sign in to bid and save your journey</h1><p>Create an account to participate in preview auctions. Staff administration uses the separate secure Admin area.</p><form data-customer-auth data-mode="login"><label>Email<input type="email" name="email" required autocomplete="username"></label><label>Password<input type="password" name="password" minlength="8" required autocomplete="current-password"></label><button class="button">Sign in</button><p role="status"></p></form><button class="text-button" data-customer-toggle>Create an account</button></section>`;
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
      root.innerHTML=auctions.map(a=>`<section class="auction-event" data-auction="${a.id}"><header><div><p class="eyebrow">${auctionState(a)} auction</p><h2>${esc(a.title)}</h2><p>${esc(a.description||'')}</p></div><div class="auction-clock"><span>${auctionState(a)==='upcoming'?'Starts in':'Time remaining'}</span><strong data-countdown="${esc(auctionState(a)==='upcoming'?a.starts_at:a.ends_at)}">${countdown(auctionState(a)==='upcoming'?a.starts_at:a.ends_at)}</strong></div></header><div class="auction-lots">${[...(a.auction_lots||[])].sort((x,y)=>x.lot_number-y.lot_number).map(l=>{const v=l.vehicle||{},img=vehicleImages({...v,images:v.vehicle_images||[]})[0];const current=Number(l.current_bid||l.starting_bid||0);return `<article class="auction-lot"><a href="vehicle.html?slug=${encodeURIComponent(v.slug||'')}"><img src="${esc(img.src)}" ${img.fallback?`data-local-fallback="${esc(img.fallback)}"`:''} alt="${esc(img.alt)}"><span>Lot ${l.lot_number}</span></a><div><h3>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</h3><p>${esc(v.variant||'')}</p><div class="bid-price"><span>${l.bid_count?'Current bid':'Starting bid'}</span><strong>${money(current)}</strong><small>${l.bid_count||0} bid${Number(l.bid_count)===1?'':'s'}</small></div>${auctionState(a)==='live'?`<form class="bid-form" data-lot="${l.id}" data-min="${current+Number(a.bid_increment)}"><label>Bid amount<input type="number" name="amount" min="${current+Number(a.bid_increment)}" step="${a.bid_increment}" value="${current+Number(a.bid_increment)}"></label><button class="button" type="submit">Place preview bid</button><p role="status"></p></form>`:'<p class="auction-status">Bidding is not open right now.</p>'}</div></article>`}).join('')}</div></section>`).join('');
      bindImageFallbacks(root);
      root.querySelectorAll('.bid-form').forEach(form=>form.onsubmit=async e=>{e.preventDefault();const status=form.querySelector('[role=status]'),session=await validSession();if(!session){status.innerHTML='Please <a href="account.html">sign in or create an account</a> to bid.';return}status.textContent='Submitting bid…';try{const body={lot_id:form.dataset.lot,bidder_id:session.user.id,amount:Number(form.amount.value)};const res=await fetch(`${CFG.url}/rest/v1/auction_bids`,{method:'POST',headers:jsonHeaders(session.access_token,{Prefer:'return=minimal'}),body:JSON.stringify(body)});if(!res.ok)throw new Error(await res.text());status.textContent='Bid accepted for this preview auction.';setTimeout(()=>renderAuctions(),700)}catch(err){status.textContent=`Bid not accepted: ${String(err.message).replace(/[{}\[\]"]/g,'')}`}});
      clearInterval(renderAuctions.timer); renderAuctions.timer=setInterval(()=>root.querySelectorAll('[data-countdown]').forEach(el=>el.textContent=countdown(el.dataset.countdown)),1000);
    }catch(err){root.innerHTML='<div class="empty"><h2>Auctions could not load</h2><p>Please try again or browse the main inventory.</p><a class="button" href="inventory.html">Browse cars</a></div>'}
  }

  function assistantMatches(q,data){
    const text=q.toLowerCase(); let rows=data.filter(v=>v.status!=='archived');
    const price=text.match(/(?:under|below|less than|up to|max|budget(?: of)?)\s*(?:r|zar)?\s*([\d,.]+)\s*([km])?/i); if(price){let n=Number(price[1].replace(/,/g,''));if(price[2]?.toLowerCase()==='k')n*=1000;if(price[2]?.toLowerCase()==='m')n*=1000000;rows=rows.filter(v=>Number(v.price)<=n)}
    const year=text.match(/(?:from|newer than|after)\s*(20\d{2})/); if(year)rows=rows.filter(v=>Number(v.year)>=Number(year[1]));
    const mileage=text.match(/(?:under|below|max(?:imum)?)\s*([\d,.]+)\s*(?:km|kilomet)/); if(mileage){const n=Number(mileage[1].replace(/,/g,''));rows=rows.filter(v=>Number(v.mileage)<=n)}
    const make=[...new Set(data.map(v=>v.make).filter(Boolean))].find(m=>text.includes(m.toLowerCase())); if(make)rows=rows.filter(v=>v.make===make);
    if(/automatic|auto\b|cvt|dct/.test(text))rows=rows.filter(v=>/automatic|cvt|dct/i.test(`${v.transmission} ${v.variant||''}`)); if(/manual/.test(text))rows=rows.filter(v=>/manual/i.test(v.transmission)); if(/diesel/.test(text))rows=rows.filter(v=>/diesel/i.test(v.fuel)); if(/petrol/.test(text))rows=rows.filter(v=>/petrol/i.test(v.fuel));
    for(const type of ['suv','sedan','hatchback','mpv','bakkie'])if(text.includes(type))rows=rows.filter(v=>String(v.body_type).toLowerCase()===type);
    return rows;
  }
  function assistantReply(q,data){
    const text=q.trim().toLowerCase(); if(!text)return{text:'Tell me your budget, preferred make, transmission, body type or year and I will search Romeo’s current marketplace.'};
    if(/auction|bid/.test(text))return{text:'Romeo Auto Net has an Auctions area for scheduled vehicle auctions and preview bidding.',link:'auctions.html',label:'Open auctions'};
    if(/contact|phone|call|whatsapp|email|reach/.test(text))return{text:`Call or WhatsApp Romeo Auto Net on +27 65 982 8909, or email ${CFG.email}.`};
    if(/finance|monthly payment|credit/.test(text))return{text:'You can estimate a monthly instalment and submit a finance enquiry from the Finance page. Finance remains subject to the relevant assessment and approval.',link:'finance.html',label:'Open finance'};
    if(/trade|sell my car|sell a car/.test(text))return{text:'Use Sell / Trade-In to send your vehicle details to the Romeo team.',link:'trade-in.html',label:'Sell or trade in'};
    if(/cheapest|lowest price|most affordable/.test(text)){const rows=[...data].sort((a,b)=>a.price-b.price);return rows.length?{text:`The lowest-priced vehicle currently displayed is the ${rows[0].year} ${rows[0].make} ${rows[0].model} at ${money(rows[0].price)}.`,cars:rows.slice(0,3)}:{text:'There is no vehicle inventory available right now.'}}
    const rows=assistantMatches(text,data); const hasFilter=/(under|below|budget|automatic|manual|diesel|petrol|suv|sedan|hatchback|mpv|bakkie|20\d{2})/.test(text)||data.some(v=>text.includes(String(v.make).toLowerCase()));
    if(/what (cars|vehicles)|available|show me|inventory|stock/.test(text)&&!hasFilter)return{text:`There are ${data.length} vehicles in the current marketplace preview. Here are a few options.`,cars:data.slice(0,5),link:'inventory.html',label:'Browse all cars'};
    if(hasFilter)return rows.length?{text:`I found ${rows.length} matching vehicle${rows.length===1?'':'s'}.`,cars:rows.slice(0,5),link:'inventory.html',label:'Browse matches'}:{text:'I do not currently have a vehicle matching those criteria. Try another budget, make, year or body type, or contact the Romeo team.'};
    return{text:'I do not have that information yet. Ask me about available vehicles, budgets, makes, years, body types, auctions, finance or how to contact Romeo Auto Net.'};
  }

  async function setupAssistant(){
    if(document.querySelector('.romeo-assistant-toggle')||document.body.dataset.page==='admin')return;
    const toggle=document.createElement('button');toggle.type='button';toggle.className='romeo-assistant-toggle';toggle.setAttribute('aria-expanded','false');toggle.innerHTML='<span aria-hidden="true">✦</span><b>Ask Romeo</b>';
    const panel=document.createElement('section');panel.className='romeo-assistant';panel.hidden=true;panel.setAttribute('aria-label','Romeo vehicle assistant');panel.innerHTML=`<div class="assistant-head"><div><small>ROMEO AUTO NET</small><h2>Smart vehicle assistant</h2></div><button type="button" data-assistant-close aria-label="Close assistant">×</button></div><div class="assistant-log" aria-live="polite"><div class="assistant-message bot">Tell me what you are looking for — for example “automatic SUV under R300,000” or “cars from 2022”.</div></div><div class="assistant-chips"><button>Cheapest car</button><button>Automatic SUVs</button><button>Cars under R250,000</button><button>Auctions</button></div><form class="assistant-form"><label class="sr-only" for="assistant-q">Ask Romeo</label><input id="assistant-q" name="q" autocomplete="off" placeholder="What are you looking for?"><button>Send</button></form>`;
    document.body.append(toggle,panel); let data=null; const log=panel.querySelector('.assistant-log');
    const add=(cls,html)=>{const d=document.createElement('div');d.className=`assistant-message ${cls}`;d.innerHTML=html;log.append(d);log.scrollTop=log.scrollHeight};
    const ask=async q=>{add('user',esc(q));if(!data){add('bot','Searching the live marketplace…');data=await inventory();log.lastElementChild.remove()}const r=assistantReply(q,data);let html=`<p>${esc(r.text)}</p>`;if(r.cars?.length)html+=`<div class="assistant-cars">${r.cars.map(v=>`<a href="vehicle.html?slug=${encodeURIComponent(v.slug)}"><span>${esc(v.year)} ${esc(v.make)}</span><b>${esc(v.model)}</b><strong>${money(v.price)}</strong></a>`).join('')}</div>`;if(r.link)html+=`<a class="assistant-link" href="${r.link}">${esc(r.label||'Open')}</a>`;add('bot',html)};
    toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('input').focus()};panel.querySelector('[data-assistant-close]').onclick=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false')};panel.querySelector('.assistant-form').onsubmit=e=>{e.preventDefault();const q=e.currentTarget.q.value.trim();if(q){e.currentTarget.q.value='';ask(q)}};panel.querySelectorAll('.assistant-chips button').forEach(b=>b.onclick=()=>ask(b.textContent));
  }

  menu(); setOfflineState(); installAppNav(); updateCompareDock(); setupForms(); setupFinanceCalculator();
  renderHome(); renderInventory(); renderVehicle(); renderFavourites(); renderCompare(); renderAuctions(); setupAccount(); setupAssistant();
})();
