(() => {
'use strict';

const CFG = {
  url: 'https://eksskdcnregeevvfpoqu.supabase.co',
  key: 'sb_publishable_ZoOuwqysv-V97WcOoZWvNw_zOoV6Zgv',
  bucket: 'vehicle-images',
  timezone: 'Africa/Johannesburg',
  currency: 'ZAR'
};
const SESSION_KEY = 'romeo-staff-session-v3';
const SIDEBAR_KEY = 'romeo-sidebar-collapsed';
const root = document.querySelector('#admin-root');

const state = {
  session: null,
  profile: null,
  settings: null,
  vehicles: [],
  vehicleImages: [],
  auctions: [],
  bids: [],
  staff: [],
  leads: { general: [], finance: [], trade: [] },
  audit: [],
  notifications: [],
  notificationReads: new Set(),
  notificationPrefs: null,
  banners: [],
  posts: [],
  view: 'overview',
  sidebarCollapsed: localStorage.getItem(SIDEBAR_KEY) === '1',
  realtime: null,
  globalSearchOpen: false
};

const ICONS = {
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  car:'<path d="M5 17h14l-1.2-5.2A2 2 0 0 0 15.85 10h-7.7a2 2 0 0 0-1.95 1.8L5 17Z"/><path d="M7 17v2M17 17v2M7.5 14h.01M16.5 14h.01"/>',
  gavel:'<path d="m14 13-7.5 7.5M9 4l7 7M7 6l7 7M13 2l3 3-7 7-3-3 7-7ZM17 10l3 3-7 7-3-3 7-7Z"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  finance:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  trade:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  content:'<path d="M4 3h16v18H4zM8 7h8M8 11h8M8 15h5"/>',
  staff:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  report:'<path d="M4 4h16v16H4zM8 16v-4M12 16V8M16 16v-6"/>',
  audit:'<path d="M12 8v5l3 2M3.05 11A9 9 0 1 0 5.64 5.64L3 8M3 3v5h5"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21H9v-.1A1.7 1.7 0 0 0 7.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 3.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H2V10h.1A1.7 1.7 0 0 0 3.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 8 4.6a1.7 1.7 0 0 0 1-.6A1.7 1.7 0 0 0 9.4 2.9V3H14v-.1A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 20.4 9c.38.28.74.41 1.1.4H22V14h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/>',
  download:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  upload:'<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  logout:'<path d="M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  filter:'<path d="M4 5h16l-6 7v5l-4 2v-7L4 5Z"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'
};
function icon(name, cls='') { return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.chevron}</svg>`; }

const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const money = v => new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR',maximumFractionDigits:0}).format(Number(v||0));
const num = v => new Intl.NumberFormat('en-ZA').format(Number(v||0));
const fmtDate = v => v ? new Intl.DateTimeFormat('en-ZA',{dateStyle:'medium',timeStyle:'short',timeZone:CFG.timezone}).format(new Date(v)) : '—';
const fileSize = bytes => { const n=Number(bytes||0); if(n<1024)return `${n} B`; if(n<1048576)return `${(n/1024).toFixed(1)} KB`; if(n<1073741824)return `${(n/1048576).toFixed(1)} MB`; return `${(n/1073741824).toFixed(2)} GB`; };
const slugify = s => String(s||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const initials = name => String(name||'Romeo User').trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()||'').join('') || 'RA';
const headers = (token, extra={}) => ({apikey:CFG.key,'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{ }),...extra});
const session = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)||'null'); } catch { return null; } };
const saveSession = s => s ? localStorage.setItem(SESSION_KEY,JSON.stringify({...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+Number(s.expires_in||3600)})) : localStorage.removeItem(SESSION_KEY);

async function api(path,{method='GET',body,prefer='return=representation',token=state.session?.access_token,raw=false}={}) {
  const r=await fetch(`${CFG.url}/rest/v1/${path}`,{method,headers:headers(token,{Prefer:prefer}),body:body===undefined?undefined:JSON.stringify(body)});
  if(!r.ok) throw Error(await r.text());
  if(raw) return r;
  const t=await r.text(); return t?JSON.parse(t):null;
}
async function rpc(name, body={}) {
  const r=await fetch(`${CFG.url}/rest/v1/rpc/${name}`,{method:'POST',headers:headers(state.session?.access_token),body:JSON.stringify(body)});
  if(!r.ok) throw Error(await r.text());
  const t=await r.text(); return t?JSON.parse(t):null;
}
async function auth(mode,email,password) {
  const url=mode==='signup'?`${CFG.url}/auth/v1/signup`:`${CFG.url}/auth/v1/token?grant_type=password`;
  const r=await fetch(url,{method:'POST',headers:headers(),body:JSON.stringify({email,password})});
  const d=await r.json(); if(!r.ok) throw Error(d.msg||d.error_description||d.message||'Sign-in failed'); return d;
}
async function validSession(){
  let s=session(); if(!s?.access_token)return null;
  if((s.expires_at||0)>Math.floor(Date.now()/1000)+60)return s;
  if(!s.refresh_token)return null;
  try { const r=await fetch(`${CFG.url}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:headers(),body:JSON.stringify({refresh_token:s.refresh_token})}); const d=await r.json(); if(!r.ok)throw 0; saveSession(d); return d; }
  catch { saveSession(null); return null; }
}
function toast(msg,type='ok'){
  let el=document.querySelector('.admin-toast');
  if(!el){el=document.createElement('div');el.className='admin-toast';document.body.append(el)}
  el.textContent=msg; el.dataset.type=type; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('show'),3300);
}
function avatarHtml(size='normal') {
  const p=state.profile||{}; const name=p.display_name||state.session?.user?.email||'Romeo User';
  return p.avatar_url ? `<span class="profile-avatar ${size}"><img src="${esc(p.avatar_url)}" alt="${esc(name)}"></span>` : `<span class="profile-avatar ${size}">${esc(initials(name))}</span>`;
}
function roleLabel(){ return state.profile?.role==='admin'?'Administrator':'Editor'; }

async function touchProfile(){ try { await rpc('touch_my_profile'); } catch {} }
async function logClientAction(action, category, message, route='overview', entityType=null, entityId=null, entityLabel=null, details={}){
  try{ await api('audit_logs',{method:'POST',prefer:'return=minimal',body:{actor_id:state.session.user.id,actor_email:state.session.user.email,actor_name:state.profile?.display_name||state.session.user.email,action,category,entity_type:entityType,entity_id:entityId,entity_label:entityLabel,route,message,details}}); }catch{}
}

async function loadData(){
  const requests=[
    api('vehicles?select=*&order=updated_at.desc'),
    api('vehicle_images?select=*&order=created_at.desc'),
    api('auctions?select=*,auction_lots(*)&order=starts_at.desc'),
    api('site_settings?select=*&id=eq.1'),
    api('enquiries?select=*&order=created_at.desc'),
    api('finance_enquiries?select=*&order=created_at.desc'),
    api('trade_in_enquiries?select=*&order=created_at.desc'),
    api('audit_logs?select=*&order=created_at.desc&limit=500'),
    api('notifications?select=*&order=created_at.desc&limit=120'),
    api(`notification_reads?select=notification_id&user_id=eq.${state.session.user.id}`),
    api(`notification_preferences?select=*&user_id=eq.${state.session.user.id}`),
    api('site_banners?select=*&order=sort_order.asc,created_at.asc'),
    api('blog_posts?select=*&order=updated_at.desc')
  ];
  const [vehicles,vehicleImages,auctions,settings,general,finance,trade,audit,notifications,reads,prefs,banners,posts]=await Promise.all(requests);
  state.vehicles=vehicles||[]; state.vehicleImages=vehicleImages||[]; state.auctions=auctions||[]; state.settings=settings?.[0]||{};
  state.leads={general:general||[],finance:finance||[],trade:trade||[]}; state.audit=audit||[]; state.notifications=notifications||[];
  state.notificationReads=new Set((reads||[]).map(x=>Number(x.notification_id))); state.notificationPrefs=prefs?.[0]||null; state.banners=banners||[]; state.posts=posts||[];
  if(!state.notificationPrefs){
    const created=await api('notification_preferences',{method:'POST',body:{user_id:state.session.user.id}}); state.notificationPrefs=created?.[0]||{enabled:true,inventory:true,auctions:true,leads:true,finance:true,trade_ins:true,staff:true,content:true,system:true};
  }
  if(state.profile?.role==='admin'){
    try{ state.staff=await api('staff_access?select=*&order=protected.desc,created_at.asc'); }catch{ state.staff=[]; }
  }
}

function navItems(){
  return [
    ['overview','dashboard','Dashboard'],['inventory','car','Inventory'],['auctions','gavel','Auctions'],['customers','users','Customers & Leads'],
    ['finance','finance','Finance'],['trade','trade','Trade-Ins'],['content','content','Content'],['staff','staff','Staff'],
    ['reports','report','Reports'],['audit','audit','Audit Log'],['settings','settings','Settings']
  ];
}
function layout(){
  root.innerHTML=`<div class="admin-v3 ${state.sidebarCollapsed?'sidebar-collapsed':''}">
    <aside class="admin-sidebar-v3" aria-label="Staff navigation">
      <button class="brand-toggle" data-sidebar-toggle aria-label="${state.sidebarCollapsed?'Expand':'Collapse'} navigation">
        <img class="brand-full" src="assets/brand/logo-original-clean.png" alt="Romeo Auto Net">
        <img class="brand-mark" src="icon-192.png" alt="">
      </button>
      <nav>${navItems().map(([id,ic,label])=>`<button data-admin-view="${id}" title="${esc(label)}" ${state.view===id?'aria-current="page"':''}>${icon(ic)}<span>${esc(label)}</span></button>`).join('')}</nav>
      <div class="sidebar-foot">
        <button data-notification-open title="Notifications">${icon('bell')}<span>Notifications</span><b class="nav-badge" data-nav-notification-count hidden>0</b></button>
        <button data-profile-menu title="Profile">${avatarHtml('tiny')}<span>${esc(state.profile?.display_name||'My Profile')}</span></button>
      </div>
    </aside>
    <section class="admin-workspace-v3">
      <header class="admin-header-v3">
        <div class="header-notification-strip" data-latest-strip>
          <span class="live-pulse"></span><div><strong>Live activity</strong><span data-latest-activity>Ready for your next update.</span></div><button data-notification-open>${icon('bell')}<span data-notification-count>0</span></button>
        </div>
        <div class="header-tools">
          <button class="mobile-sidebar-toggle" data-sidebar-toggle aria-label="Open navigation">${icon('menu')}</button>
          <button class="global-search-trigger" data-global-search>${icon('search')}<span>Search vehicles, customers, auctions, staff and activity</span><kbd>Ctrl K</kbd></button>
          <div class="header-live"><span class="sync-dot" data-sync-dot></span><div><b data-sync-label>Live</b><time data-live-time></time></div></div>
          <button class="header-avatar" data-profile-menu aria-label="Open profile menu">${avatarHtml('small')}<span><strong>${esc(state.profile?.display_name||'Staff')}</strong><small>${esc(roleLabel())}</small></span>${icon('chevron')}</button>
        </div>
      </header>
      <main id="admin-view" class="admin-view-v3"><p class="admin-loading">Loading your workspace…</p></main>
    </section>
    <div class="admin-drawer-backdrop" data-drawer-close></div>
    <aside class="notification-drawer" data-notification-drawer aria-label="Notifications"></aside>
    <div class="profile-popover" data-profile-popover hidden></div>
    <div class="command-overlay" data-command-overlay hidden></div>
  </div>`;
  bindShell(); liveTime(); setInterval(liveTime,1000); updateNotificationUI();
}
function bindShell(){
  root.querySelectorAll('[data-sidebar-toggle]').forEach(b=>b.onclick=()=>toggleSidebar());
  root.querySelector('[data-drawer-close]').onclick=()=>closeDrawers();
  root.querySelectorAll('[data-admin-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.adminView));
  root.querySelectorAll('[data-notification-open]').forEach(b=>b.onclick=()=>toggleNotifications());
  root.querySelectorAll('[data-profile-menu]').forEach(b=>b.onclick=e=>toggleProfileMenu(e.currentTarget));
  root.querySelector('[data-global-search]').onclick=()=>openCommand();
  window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCommand()} if(e.key==='Escape')closeDrawers();});
}
function toggleSidebar(){
  const shell=root.querySelector('.admin-v3');
  if(window.matchMedia('(max-width:900px)').matches){shell.classList.toggle('mobile-nav-open');return;}
  state.sidebarCollapsed=!state.sidebarCollapsed; localStorage.setItem(SIDEBAR_KEY,state.sidebarCollapsed?'1':'0'); shell.classList.toggle('sidebar-collapsed',state.sidebarCollapsed);
}
function closeDrawers(){ const shell=root.querySelector('.admin-v3'); shell?.classList.remove('mobile-nav-open','notifications-open'); root.querySelector('[data-profile-popover]')?.setAttribute('hidden',''); const overlay=root.querySelector('[data-command-overlay]'); if(overlay)overlay.hidden=true; }
function switchView(view){ state.view=view; root.querySelectorAll('[data-admin-view]').forEach(x=>x.toggleAttribute('aria-current',x.dataset.adminView===view)); closeDrawers(); renderView(); }
function liveTime(){ const el=root.querySelector('[data-live-time]'); if(el) el.textContent=new Intl.DateTimeFormat('en-ZA',{weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:CFG.timezone}).format(new Date()); }

function notificationAllowed(n){ const p=state.notificationPrefs||{}; if(p.enabled===false)return false; const key=n.category==='trade-ins'?'trade_ins':n.category; return p[key]!==false; }
function visibleNotifications(){return state.notifications.filter(notificationAllowed)}
function unreadNotifications(){return visibleNotifications().filter(n=>!state.notificationReads.has(Number(n.id)))}
function updateNotificationUI(){
  const unread=unreadNotifications(); root.querySelectorAll('[data-notification-count]').forEach(el=>el.textContent=unread.length);
  const nav=root.querySelector('[data-nav-notification-count]'); if(nav){nav.textContent=unread.length;nav.hidden=!unread.length}
  const latest=visibleNotifications()[0]; const strip=root.querySelector('[data-latest-activity]'); if(strip) strip.textContent=latest?`${latest.message} · ${relativeTime(latest.created_at)}`:'No new activity yet.';
}
function relativeTime(v){const d=(Date.now()-new Date(v))/1000;if(d<60)return 'just now';if(d<3600)return `${Math.floor(d/60)} min ago`;if(d<86400)return `${Math.floor(d/3600)} hr ago`;return fmtDate(v)}
function toggleNotifications(){ const shell=root.querySelector('.admin-v3'); shell.classList.toggle('notifications-open'); renderNotificationDrawer(); }
function renderNotificationDrawer(){
  const el=root.querySelector('[data-notification-drawer]'); const list=visibleNotifications();
  el.innerHTML=`<div class="drawer-head"><div><p>Activity centre</p><h2>Notifications</h2></div><button data-close>${icon('close')}</button></div>
  <div class="notification-actions"><button data-mark-all-read>Mark all read</button><button data-notification-settings>Preferences</button></div>
  <div class="notification-list">${list.map(n=>`<button class="notification-item ${state.notificationReads.has(Number(n.id))?'read':'unread'}" data-notification-id="${n.id}" data-route="${esc(n.route||'overview')}"><span class="notification-dot"></span><div><strong>${esc(n.title)}</strong><p>${esc(n.message)}</p><small>${esc(n.actor_name||n.actor_email||'Romeo Auto Net')} · ${esc(fmtDate(n.created_at))}</small></div>${icon('chevron')}</button>`).join('')||'<div class="empty-state small"><h3>You’re all caught up</h3><p>New activity will appear here as it happens.</p></div>'}</div>`;
  el.querySelector('[data-close]').onclick=()=>root.querySelector('.admin-v3').classList.remove('notifications-open');
  el.querySelector('[data-mark-all-read]').onclick=markAllRead;
  el.querySelector('[data-notification-settings]').onclick=()=>switchView('settings');
  el.querySelectorAll('[data-notification-id]').forEach(b=>b.onclick=async()=>{await markRead(Number(b.dataset.notificationId));switchView(b.dataset.route||'overview')});
}
async function markRead(id){ if(state.notificationReads.has(id))return; try{await api('notification_reads',{method:'POST',prefer:'return=minimal',body:{user_id:state.session.user.id,notification_id:id}});state.notificationReads.add(id);updateNotificationUI()}catch{} }
async function markAllRead(){ for(const n of unreadNotifications()) await markRead(Number(n.id)); renderNotificationDrawer(); }

function toggleProfileMenu(anchor){
  const p=root.querySelector('[data-profile-popover]'); if(!p.hidden){p.hidden=true;return}
  p.innerHTML=`<div class="profile-menu-head">${avatarHtml('normal')}<div><strong>${esc(state.profile?.display_name||'Staff')}</strong><span>${esc(state.session.user.email)}</span></div></div><button data-profile-view>${icon('staff')}<span>My profile</span></button><button data-profile-settings>${icon('settings')}<span>Settings</span></button><button data-signout>${icon('logout')}<span>Sign out</span></button>`;
  p.hidden=false; p.querySelector('[data-profile-view]').onclick=()=>openProfileDialog(); p.querySelector('[data-profile-settings]').onclick=()=>switchView('settings'); p.querySelector('[data-signout]').onclick=signout;
}
function signout(){ logClientAction('logout','staff',`${state.profile?.display_name||state.session.user.email} signed out.`,'staff'); saveSession(null); location.reload(); }
function openProfileDialog(){
  const dlg=document.createElement('dialog');dlg.className='admin-dialog profile-dialog'; const p=state.profile||{};
  dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">My profile</p><h2>Personal details</h2></div><button data-close>${icon('close')}</button></div><form><div class="profile-editor-avatar">${avatarHtml('large')}<div><strong>${esc(p.display_name||'Staff')}</strong><span>${esc(roleLabel())}</span></div></div><label>Display name<input name="display_name" value="${esc(p.display_name||'')}"></label><label>Phone<input name="phone" value="${esc(p.phone||'')}" placeholder="Optional"></label><label class="upload-button wide">${icon('image')}Choose profile photo<input name="profile_photo" type="file" accept="image/jpeg,image/png,image/webp" hidden></label><input name="avatar_url" type="hidden" value="${esc(p.avatar_url||'')}"><small class="profile-photo-note">If no photo is added, your initials are shown automatically.</small><div class="dialog-actions"><button type="button" class="button ghost" data-close>Cancel</button><button class="button">Save profile</button></div><p role="status"></p></form>`;
  document.body.append(dlg);dlg.showModal();dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>{dlg.close();dlg.remove()});
  const form=dlg.querySelector('form'),fileInput=form.profile_photo,note=dlg.querySelector('.profile-photo-note');fileInput.onchange=()=>{if(fileInput.files?.[0])note.textContent=`Selected: ${fileInput.files[0].name}`};
  form.onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,status=f.querySelector('[role=status]'),fd=new FormData(f);status.textContent='Saving…';try{let avatar=String(fd.get('avatar_url')||'').trim()||null;const photo=fileInput.files?.[0];if(photo){if(photo.size>5*1024*1024)throw Error('Profile photo must be smaller than 5 MB.');const safe=photo.name.toLowerCase().replace(/[^a-z0-9.]+/g,'-'),path=`profile/${state.session.user.id}/${Date.now()}-${safe}`,encoded=path.split('/').map(encodeURIComponent).join('/');const r=await fetch(`${CFG.url}/storage/v1/object/${CFG.bucket}/${encoded}`,{method:'POST',headers:{apikey:CFG.key,Authorization:`Bearer ${state.session.access_token}`,'Content-Type':photo.type||'image/jpeg','x-upsert':'false'},body:photo});if(!r.ok)throw Error(await r.text());avatar=`${CFG.url}/storage/v1/object/public/${CFG.bucket}/${path}`;}const body={display_name:String(fd.get('display_name')||'').trim()||null,phone:String(fd.get('phone')||'').trim()||null,avatar_url:avatar,updated_at:new Date().toISOString()};await api(`profiles?id=eq.${state.session.user.id}`,{method:'PATCH',prefer:'return=minimal',body});state.profile={...state.profile,...body};await logClientAction('profile_update','staff','Profile details were updated.','staff');toast('Profile updated');dlg.close();dlg.remove();layout();renderView()}catch(err){console.error(err);status.textContent=String(err.message||'Could not save profile.')}};
}

function openCommand(){
  const overlay=root.querySelector('[data-command-overlay]'); overlay.hidden=false; state.globalSearchOpen=true;
  overlay.innerHTML=`<section class="command-panel"><div class="command-input">${icon('search')}<input autofocus type="search" placeholder="Search Romeo Auto Net…"><kbd>Esc</kbd></div><div class="command-results"><p class="command-hint">Search inventory, customers, auctions, staff and recent activity.</p></div></section>`;
  const input=overlay.querySelector('input'),results=overlay.querySelector('.command-results'); input.focus(); input.oninput=()=>drawCommand(input.value,results); overlay.onclick=e=>{if(e.target===overlay)overlay.hidden=true};
}
function drawCommand(q,container){
  q=String(q||'').trim().toLowerCase(); if(!q){container.innerHTML='<p class="command-hint">Start typing to search across your workspace.</p>';return}
  const hits=[];
  state.vehicles.filter(v=>`${v.stock_number} ${v.year} ${v.make} ${v.model} ${v.variant||''}`.toLowerCase().includes(q)).slice(0,5).forEach(v=>hits.push({view:'inventory',icon:'car',title:`${v.year} ${v.make} ${v.model}`,meta:`${v.stock_number} · ${money(v.price)}`}));
  [...state.leads.general,...state.leads.finance,...state.leads.trade].filter(x=>`${x.name||''} ${x.email||''} ${x.phone||''}`.toLowerCase().includes(q)).slice(0,4).forEach(x=>hits.push({view:'customers',icon:'users',title:x.name||'Customer',meta:x.phone||x.email||'Enquiry'}));
  state.auctions.filter(a=>`${a.title} ${a.description||''}`.toLowerCase().includes(q)).slice(0,4).forEach(a=>hits.push({view:'auctions',icon:'gavel',title:a.title,meta:`${fmtDate(a.starts_at)} · ${a.status}`}));
  state.staff.filter(s=>`${s.display_name||''} ${s.email}`.toLowerCase().includes(q)).slice(0,4).forEach(s=>hits.push({view:'staff',icon:'staff',title:s.display_name||s.email,meta:`${s.role}`}));
  state.audit.filter(a=>`${a.actor_name||''} ${a.message||''} ${a.entity_label||''}`.toLowerCase().includes(q)).slice(0,4).forEach(a=>hits.push({view:'audit',icon:'audit',title:a.message,meta:`${a.actor_name||a.actor_email} · ${fmtDate(a.created_at)}`}));
  container.innerHTML=hits.map((h,i)=>`<button data-command-view="${h.view}">${icon(h.icon)}<span><strong>${esc(h.title)}</strong><small>${esc(h.meta)}</small></span>${icon('chevron')}</button>`).join('')||'<div class="empty-state small"><h3>No matches</h3><p>Try a stock number, customer name, auction title or staff member.</p></div>';
  container.querySelectorAll('[data-command-view]').forEach(b=>b.onclick=()=>{root.querySelector('[data-command-overlay]').hidden=true;switchView(b.dataset.commandView)});
}

function statusPill(v){ const label=String(v||'unknown').replace(/_/g,' '); return `<span class="status-chip status-${esc(v)}"><span></span>${esc(label)}</span>`; }
function pageHead(eyebrow,title,copy,actions=''){return `<section class="admin-page-head-v3"><div><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1><p>${esc(copy)}</p></div><div class="head-actions-v3">${actions}</div></section>`}
function emptyState(title,copy,action=''){return `<div class="empty-state"><div class="empty-icon">${icon('car')}</div><h3>${esc(title)}</h3><p>${esc(copy)}</p>${action}</div>`}

function chartBars(items,{value=v=>v.value,label=v=>v.label,format=v=>String(v)}={}){
  const max=Math.max(1,...items.map(value)); return `<div class="bar-chart">${items.map(it=>`<div class="bar-row"><span>${esc(label(it))}</span><div class="bar-track"><i style="width:${Math.max(2,(value(it)/max)*100)}%"></i></div><strong>${esc(format(value(it)))}</strong></div>`).join('')}</div>`;
}
function chartDonut(items){
  const total=items.reduce((s,x)=>s+x.value,0)||1; let acc=0; const segs=items.map((x,i)=>{const start=acc/total*360;acc+=x.value;const end=acc/total*360;return `var(--chart-${i}) ${start}deg ${end}deg`}).join(',');
  return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${segs})"><span><strong>${num(total===1&&items.every(x=>x.value===0)?0:items.reduce((s,x)=>s+x.value,0))}</strong><small>Total</small></span></div><div class="donut-legend">${items.map((x,i)=>`<div><i style="background:var(--chart-${i})"></i><span>${esc(x.label)}</span><strong>${num(x.value)}</strong></div>`).join('')}</div></div>`;
}
function monthlySeries(rows,months=6){
  const now=new Date(), buckets=[]; for(let i=months-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);buckets.push({key:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,label:d.toLocaleString('en-ZA',{month:'short'}),value:0})}
  rows.forEach(r=>{const d=new Date(r.created_at||r.updated_at);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;const b=buckets.find(x=>x.key===key);if(b)b.value++});return buckets;
}
function lineChart(items){ const max=Math.max(1,...items.map(x=>x.value)),w=620,h=170,p=20; const pts=items.map((x,i)=>`${p+(i*(w-2*p)/Math.max(1,items.length-1))},${h-p-(x.value/max)*(h-2*p)}`).join(' ');return `<div class="line-chart"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Activity over time"><defs><linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polyline class="line-grid" points="${p},${h-p} ${w-p},${h-p}"/><polygon class="line-area" points="${p},${h-p} ${pts} ${w-p},${h-p}"/><polyline class="line-path" points="${pts}"/>${items.map((x,i)=>`<circle cx="${p+(i*(w-2*p)/Math.max(1,items.length-1))}" cy="${h-p-(x.value/max)*(h-2*p)}" r="4"><title>${x.label}: ${x.value}</title></circle>`).join('')}</svg><div class="line-labels">${items.map(x=>`<span>${esc(x.label)}</span>`).join('')}</div></div>` }

function mediaUsage(){ const bytes=state.vehicleImages.reduce((s,x)=>s+Number(x.file_size||0),0)+state.banners.reduce((s,x)=>s+Number(x.file_size||0),0); const limit=Number(state.settings.media_soft_limit_mb||850)*1048576; const percent=Math.min(100,Math.round(bytes/Math.max(1,limit)*100)); return {bytes,limit,percent}; }

async function renderOverview(){
  const view=root.querySelector('#admin-view'); const allLeads=[...state.leads.general,...state.leads.finance,...state.leads.trade]; const published=state.vehicles.filter(v=>v.published).length;
  const available=state.vehicles.filter(v=>v.status==='available'&&v.published).length,reserved=state.vehicles.filter(v=>v.status==='reserved').length,sold=state.vehicles.filter(v=>v.status==='sold').length;
  const stockValue=state.vehicles.filter(v=>v.published&&v.status==='available').reduce((s,v)=>s+Number(v.price||0),0);
  const now=Date.now(); const liveAuctions=state.auctions.filter(a=>a.published&&new Date(a.starts_at).getTime()<=now&&new Date(a.ends_at).getTime()>now).length;
  const statusItems=[{label:'Available',value:available},{label:'Reserved',value:reserved},{label:'Sold',value:sold},{label:'Other',value:Math.max(0,state.vehicles.length-available-reserved-sold)}];
  const bodyCounts=Object.entries(state.vehicles.reduce((m,v)=>{const k=v.body_type||'Other';m[k]=(m[k]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([label,value])=>({label,value}));
  const series=monthlySeries(allLeads,6); const recent=state.audit.slice(0,7);
  view.innerHTML=`${pageHead('Live operations','Marketplace dashboard','A real-time view of stock, customers, auctions and team activity.',`<button class="button-v3" data-add-vehicle>${icon('plus')}Add vehicle</button>`)}
  <section class="metric-grid-v3">
    ${[['Published stock',published,'car'],['Available',available,'check'],['Stock value',money(stockValue),'finance'],['Live auctions',liveAuctions,'gavel'],['Customer enquiries',allLeads.length,'users'],['Unread activity',unreadNotifications().length,'bell']].map(([label,value,ic])=>`<article>${icon(ic)}<div><p>${esc(label)}</p><strong>${typeof value==='number'?num(value):esc(value)}</strong></div></article>`).join('')}
  </section>
  <section class="dashboard-grid">
    <article class="panel-v3 chart-panel"><div class="panel-title"><div><p>Inventory mix</p><h2>Stock status</h2></div><button data-view="inventory">View inventory</button></div>${chartDonut(statusItems)}</article>
    <article class="panel-v3 chart-panel"><div class="panel-title"><div><p>Customer demand</p><h2>Enquiries over 6 months</h2></div><button data-view="customers">Open customers</button></div>${lineChart(series)}</article>
    <article class="panel-v3 chart-panel"><div class="panel-title"><div><p>What you carry</p><h2>Body type mix</h2></div></div>${bodyCounts.length?chartBars(bodyCounts):emptyState('No vehicles yet','Body-type reporting will appear as inventory is added.')}</article>
    <article class="panel-v3"><div class="panel-title"><div><p>Latest movement</p><h2>Recent activity</h2></div><button data-view="audit">Open audit log</button></div><div class="activity-feed">${recent.map(a=>`<button data-activity-route="${esc(a.route||'overview')}"><span class="activity-icon">${icon(a.category==='auctions'?'gavel':a.category==='staff'?'staff':a.category==='content'?'content':'car')}</span><div><strong>${esc(a.message)}</strong><p>${esc(a.actor_name||a.actor_email||'Romeo Auto Net')}</p><small>${esc(fmtDate(a.created_at))}</small></div>${icon('chevron')}</button>`).join('')||'<p class="muted">Activity will appear here as your team works.</p>'}</div></article>
  </section>`;
  view.querySelector('[data-add-vehicle]').onclick=()=>openVehicleEditor(); view.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view)); view.querySelectorAll('[data-activity-route]').forEach(b=>b.onclick=()=>switchView(b.dataset.activityRoute));
}

function inventoryRows(rows){return rows.map(v=>`<tr data-vehicle-row="${v.id}"><td><div class="vehicle-table-title"><span class="stock-no">${esc(v.stock_number||'—')}</span><strong>${esc(v.year)} ${esc(v.make)} ${esc(v.model)}</strong><small>${esc(v.variant||'')}${v.demo_seed?' · Preview':''}</small></div></td><td>${money(v.price)}</td><td>${num(v.mileage)} km</td><td>${statusPill(v.status)}</td><td><span class="publish-chip ${v.published?'live':'hidden'}">${v.published?'Published':'Hidden'}</span></td><td><div class="icon-actions"><button title="Edit" data-edit="${v.id}">${icon('edit')}</button><a title="View public page" href="vehicle.html?slug=${encodeURIComponent(v.slug)}" target="_blank">${icon('eye')}</a><button class="danger-icon" title="Delete" data-delete="${v.id}">${icon('trash')}</button></div></td></tr>`).join('')}
function renderInventory(){
  const view=root.querySelector('#admin-view');
  view.innerHTML=`${pageHead('Inventory','Vehicle inventory',`${state.vehicles.length} vehicles in your workspace. Search, filter, export or manage stock without rebuilding the site.`,`<button class="button-v3 secondary" data-export>${icon('download')}Export</button><button class="button-v3" data-add>${icon('plus')}Add vehicle</button>`)}
    <section class="toolbar-v3"><label class="toolbar-search">${icon('search')}<input type="search" data-search placeholder="Search stock number, make, model or variant"></label><select data-status><option value="">All statuses</option><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option><option value="archived">Archived</option></select><select data-published><option value="">All visibility</option><option value="true">Published</option><option value="false">Hidden</option></select><button class="icon-button" data-filter-clear title="Clear filters">${icon('close')}</button></section>
    <div class="table-card"><div class="table-scroll"><table class="data-table modern"><thead><tr><th>Vehicle</th><th>Price</th><th>Mileage</th><th>Status</th><th>Visibility</th><th>Actions</th></tr></thead><tbody data-body></tbody></table></div></div>`;
  const search=view.querySelector('[data-search]'),status=view.querySelector('[data-status]'),published=view.querySelector('[data-published]'),body=view.querySelector('[data-body]');
  const draw=()=>{const q=search.value.toLowerCase().trim(),s=status.value,p=published.value;const rows=state.vehicles.filter(v=>(!q||`${v.stock_number} ${v.year} ${v.make} ${v.model} ${v.variant||''}`.toLowerCase().includes(q))&&(!s||v.status===s)&&(!p||String(v.published)===p));body.innerHTML=rows.length?inventoryRows(rows):`<tr><td colspan="6">${emptyState('No matching vehicles','Adjust the filters or add a new vehicle.')}</td></tr>`;bindInventoryActions(body);body.dataset.rows=JSON.stringify(rows.map(v=>v.id));};
  [search,status,published].forEach(x=>x.addEventListener(x.tagName==='INPUT'?'input':'change',draw));view.querySelector('[data-filter-clear]').onclick=()=>{search.value='';status.value='';published.value='';draw()};view.querySelector('[data-add]').onclick=()=>openVehicleEditor();view.querySelector('[data-export]').onclick=()=>{const ids=JSON.parse(body.dataset.rows||'[]');openExportDialog('Inventory',state.vehicles.filter(v=>ids.includes(v.id)),['stock_number','year','make','model','variant','price','mileage','transmission','fuel','body_type','status','published','created_at'])};draw();
}
function bindInventoryActions(scope){
  scope.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openVehicleEditor(state.vehicles.find(v=>v.id===b.dataset.edit)));
  scope.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{const v=state.vehicles.find(x=>x.id===b.dataset.delete);if(!v||!confirm(`Delete ${v.year} ${v.make} ${v.model}? This removes the inventory record and its related data.`))return;try{await api(`vehicles?id=eq.${v.id}`,{method:'DELETE',prefer:'return=minimal'});toast('Vehicle deleted');await refreshAll();renderInventory()}catch(err){toast('Vehicle could not be deleted','error')}});
}
function vehicleFormHtml(v={}){
  return `<form class="vehicle-form-v3"><div class="form-grid-v3"><label>Stock number<input name="stock_number" required value="${esc(v.stock_number||'')}"></label><label>Web address<input name="slug" required value="${esc(v.slug||'')}"></label><label>Year<input name="year" type="number" min="1990" max="2035" required value="${esc(v.year||new Date().getFullYear())}"></label><label>Make<input name="make" required value="${esc(v.make||'')}"></label><label>Model<input name="model" required value="${esc(v.model||'')}"></label><label>Variant<input name="variant" value="${esc(v.variant||'')}"></label><label>Price (ZAR)<input name="price" type="number" min="0" required value="${esc(v.price||'')}"></label><label>Mileage (km)<input name="mileage" type="number" min="0" required value="${esc(v.mileage||'')}"></label><label>Transmission<select name="transmission"><option ${v.transmission==='Manual'?'selected':''}>Manual</option><option ${v.transmission==='Automatic'?'selected':''}>Automatic</option></select></label><label>Fuel<select name="fuel"><option ${v.fuel==='Petrol'?'selected':''}>Petrol</option><option ${v.fuel==='Diesel'?'selected':''}>Diesel</option><option ${v.fuel==='Hybrid'?'selected':''}>Hybrid</option><option ${v.fuel==='Electric'?'selected':''}>Electric</option></select></label><label>Body type<input name="body_type" value="${esc(v.body_type||'')}"></label><label>Colour<input name="colour" value="${esc(v.colour||'')}"></label><label>Status<select name="status"><option value="available" ${v.status==='available'?'selected':''}>Available</option><option value="reserved" ${v.status==='reserved'?'selected':''}>Reserved</option><option value="sold" ${v.status==='sold'?'selected':''}>Sold</option><option value="archived" ${v.status==='archived'?'selected':''}>Archived</option></select></label><label class="check-label"><input name="featured" type="checkbox" ${v.featured?'checked':''}>Featured vehicle</label><label class="check-label"><input name="published" type="checkbox" ${v.published?'checked':''}>Published</label><label class="full">Description<textarea name="description" rows="4">${esc(v.description||'')}</textarea></label><label class="full">Features, one per line<textarea name="features" rows="5"></textarea></label></div><section class="editor-media"><div class="section-title"><div><h3>Vehicle photos</h3><p>Upload clear, compressed photos. The first cover photo is used throughout the marketplace.</p></div><label class="upload-button">${icon('upload')}Add photos<input name="image_files" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label></div><div class="capacity-inline" data-media-warning></div><div class="image-editor-grid" data-image-list>${v.id?'<p>Loading photos…</p>':'<p>Save the vehicle first, then add photos.</p>'}</div></section><div class="dialog-actions"><button type="button" class="button-v3 secondary" data-close>Cancel</button><button class="button-v3">${v.id?'Save changes':'Create vehicle'}</button></div><p role="status"></p></form>`;
}
async function openVehicleEditor(v=null){
  const dlg=document.createElement('dialog');dlg.className='admin-dialog vehicle-dialog';dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">${v?'Edit inventory':'New inventory'}</p><h2>${v?`${esc(v.year)} ${esc(v.make)} ${esc(v.model)}`:'Add a vehicle'}</h2></div><button data-close>${icon('close')}</button></div>${vehicleFormHtml(v||{})}`;document.body.append(dlg);dlg.showModal();dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>{dlg.close();dlg.remove()});
  const form=dlg.querySelector('form'),status=form.querySelector('[role=status]');let current=v;
  if(v){ const features=await api(`vehicle_features?select=*&vehicle_id=eq.${v.id}&order=sort_order.asc`);form.features.value=(features||[]).map(x=>x.feature).join('\n');await drawVehicleImages(v.id,form.querySelector('[data-image-list]')); }
  drawCapacityWarning(form.querySelector('[data-media-warning]'));
  form.make.addEventListener('input',()=>{if(!current&&!form.slug.dataset.touched)form.slug.value=slugify(`${form.year.value}-${form.make.value}-${form.model.value}`)});form.model.addEventListener('input',()=>{if(!current&&!form.slug.dataset.touched)form.slug.value=slugify(`${form.year.value}-${form.make.value}-${form.model.value}`)});form.slug.addEventListener('input',()=>form.slug.dataset.touched='1');
  form.onsubmit=async e=>{e.preventDefault();status.textContent='Saving vehicle…';try{const fd=new FormData(form),body={};['stock_number','slug','make','model','variant','transmission','fuel','body_type','colour','status','description'].forEach(k=>body[k]=String(fd.get(k)||'').trim()||null);['year','price','mileage'].forEach(k=>body[k]=Number(fd.get(k)||0));body.featured=form.featured.checked;body.published=form.published.checked;if(!current)body.demo_seed=false;let id=current?.id;if(id)await api(`vehicles?id=eq.${id}`,{method:'PATCH',prefer:'return=minimal',body});else{id=(await api('vehicles',{method:'POST',body}))[0].id;current={...body,id};}
    await api(`vehicle_features?vehicle_id=eq.${id}`,{method:'DELETE',prefer:'return=minimal'});const features=String(fd.get('features')||'').split('\n').map(x=>x.trim()).filter(Boolean).map((feature,sort_order)=>({vehicle_id:id,feature,sort_order}));if(features.length)await api('vehicle_features',{method:'POST',prefer:'return=minimal',body:features});
    const files=form.image_files.files; if(files.length)await uploadVehicleFiles(id,body.slug,`${body.year} ${body.make} ${body.model}`,files);
    toast('Vehicle saved');await refreshAll();dlg.close();dlg.remove();if(state.view==='inventory')renderInventory();else renderView();
  }catch(err){console.error(err);status.textContent='Could not save this vehicle. Check the details and try again.'}};
}
async function uploadVehicleFiles(vehicleId,slug,label,files){
  let existing=state.vehicleImages.filter(x=>x.vehicle_id===vehicleId).sort((a,b)=>a.sort_order-b.sort_order),order=(existing.at(-1)?.sort_order??-1)+1;
  for(const file of files){const safe=file.name.toLowerCase().replace(/[^a-z0-9.]+/g,'-');const path=`admin/${slug}/${Date.now()}-${Math.random().toString(36).slice(2,7)}-${safe}`;const encoded=path.split('/').map(encodeURIComponent).join('/');const r=await fetch(`${CFG.url}/storage/v1/object/${CFG.bucket}/${encoded}`,{method:'POST',headers:{apikey:CFG.key,Authorization:`Bearer ${state.session.access_token}`,'Content-Type':file.type||'image/jpeg','x-upsert':'false'},body:file});if(!r.ok)throw Error(await r.text());await api('vehicle_images',{method:'POST',prefer:'return=minimal',body:{vehicle_id:vehicleId,storage_path:path,alt_text:`${label} at Romeo Auto Net`,sort_order:order,is_cover:order===0,file_size:file.size,mime_type:file.type||null}});order++;}
}
async function drawVehicleImages(vehicleId,container){
  const imgs=(await api(`vehicle_images?select=*&vehicle_id=eq.${vehicleId}&order=sort_order.asc`))||[];container.innerHTML=imgs.map((x,i)=>`<article class="image-editor-card"><img src="${CFG.url}/storage/v1/object/public/${CFG.bucket}/${x.storage_path}" alt="${esc(x.alt_text||'Vehicle photo')}"><div><strong>${x.is_cover?'Cover photo':`Photo ${i+1}`}</strong><small>${fileSize(x.file_size)}</small></div><div class="icon-actions"><button title="Set as cover" data-cover="${x.id}">${icon('image')}</button><button title="Move up" data-up="${x.id}" ${i===0?'disabled':''}>↑</button><button title="Move down" data-down="${x.id}" ${i===imgs.length-1?'disabled':''}>↓</button><button class="danger-icon" title="Delete photo" data-delete-image="${x.id}">${icon('trash')}</button></div></article>`).join('')||'<p class="muted">No photos uploaded yet.</p>';
  container.querySelectorAll('[data-cover]').forEach(b=>b.onclick=async()=>{await api(`vehicle_images?vehicle_id=eq.${vehicleId}`,{method:'PATCH',prefer:'return=minimal',body:{is_cover:false}});await api(`vehicle_images?id=eq.${b.dataset.cover}`,{method:'PATCH',prefer:'return=minimal',body:{is_cover:true}});await drawVehicleImages(vehicleId,container)});
  const move=async(id,dir)=>{const idx=imgs.findIndex(x=>String(x.id)===String(id)),other=imgs[idx+dir];if(!other)return;const cur=imgs[idx];await Promise.all([api(`vehicle_images?id=eq.${cur.id}`,{method:'PATCH',prefer:'return=minimal',body:{sort_order:other.sort_order}}),api(`vehicle_images?id=eq.${other.id}`,{method:'PATCH',prefer:'return=minimal',body:{sort_order:cur.sort_order}})]);await drawVehicleImages(vehicleId,container)};
  container.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>move(b.dataset.up,-1));container.querySelectorAll('[data-down]').forEach(b=>b.onclick=()=>move(b.dataset.down,1));
  container.querySelectorAll('[data-delete-image]').forEach(b=>b.onclick=async()=>{const img=imgs.find(x=>String(x.id)===b.dataset.deleteImage);if(!img||!confirm('Delete this photo?'))return;try{const path=img.storage_path.split('/').map(encodeURIComponent).join('/');await fetch(`${CFG.url}/storage/v1/object/${CFG.bucket}/${path}`,{method:'DELETE',headers:{apikey:CFG.key,Authorization:`Bearer ${state.session.access_token}`}});await api(`vehicle_images?id=eq.${img.id}`,{method:'DELETE',prefer:'return=minimal'});toast('Photo deleted');await drawVehicleImages(vehicleId,container)}catch{toast('Photo could not be deleted','error')}});
}
function drawCapacityWarning(el){const u=mediaUsage(),warn=Number(state.settings.media_warning_percent||70),critical=Number(state.settings.media_critical_percent||85);const tone=u.percent>=critical?'critical':u.percent>=warn?'warning':'good';el.innerHTML=`<div class="capacity-mini ${tone}"><span><b>${u.percent}%</b> media capacity used</span><div><i style="width:${u.percent}%"></i></div><small>${fileSize(u.bytes)} of the recommended ${fileSize(u.limit)} working allowance. Keep photos compressed and remove unused media when capacity becomes high.</small></div>`}

async function renderAuctions(){
  const view=root.querySelector('#admin-view'); const lots=state.auctions.flatMap(a=>(a.auction_lots||[]).map(l=>({...l,auction_title:a.title,auction_status:a.status,starts_at:a.starts_at,ends_at:a.ends_at}))); const totalBids=lots.reduce((s,l)=>s+Number(l.bid_count||0),0);const now=Date.now();
  view.innerHTML=`${pageHead('Auctions','Live auction control','Create and monitor real auction events. Bid counts only change when a real signed-in bidder places a valid bid.',`<button class="button-v3 secondary" data-export>${icon('download')}Export results</button><button class="button-v3" data-new-auction>${icon('plus')}New auction</button>`)}
    <section class="metric-grid-v3 compact">${[['Auctions',state.auctions.length,'gavel'],['Lots',lots.length,'car'],['Recorded bids',totalBids,'users'],['Live now',state.auctions.filter(a=>a.published&&new Date(a.starts_at).getTime()<=now&&new Date(a.ends_at).getTime()>now).length,'check']].map(([l,v,ic])=>`<article>${icon(ic)}<div><p>${l}</p><strong>${num(v)}</strong></div></article>`).join('')}</section>
    <div class="auction-admin-list">${state.auctions.map(a=>{const isLive=a.published&&new Date(a.starts_at).getTime()<=now&&new Date(a.ends_at).getTime()>now;const bidCount=(a.auction_lots||[]).reduce((s,l)=>s+Number(l.bid_count||0),0);return `<article><div class="auction-admin-main"><div><span class="status-chip ${isLive?'status-live':'status-'+esc(a.status)}"><span></span>${isLive?'Live now':esc(a.status)}</span><h2>${esc(a.title)}</h2><p>${esc(a.description||'')}</p><div class="auction-meta"><span>Starts ${esc(fmtDate(a.starts_at))}</span><span>Ends ${esc(fmtDate(a.ends_at))}</span><span>${a.auction_lots?.length||0} lots</span><span>${bidCount} bids</span></div></div><div class="icon-actions"><button title="Edit auction" data-edit-auction="${a.id}">${icon('edit')}</button><a href="auctions.html" target="_blank" title="View public auction">${icon('eye')}</a></div></div><div class="auction-lot-strip">${(a.auction_lots||[]).slice(0,8).map(l=>{const v=state.vehicles.find(x=>x.id===l.vehicle_id);return `<div><b>Lot ${esc(l.lot_number)}</b><span>${esc(v?`${v.year} ${v.make} ${v.model}`:'Vehicle')}</span><strong>${money(l.current_bid||l.starting_bid)}</strong><small>${num(l.bid_count||0)} bids</small></div>`}).join('')||'<p>No lots assigned.</p>'}</div></article>`}).join('')||emptyState('No auctions yet','Create the first auction when you are ready to schedule vehicles for live bidding.')}</div>`;
  view.querySelector('[data-new-auction]').onclick=()=>openAuctionEditor();view.querySelectorAll('[data-edit-auction]').forEach(b=>b.onclick=()=>openAuctionEditor(state.auctions.find(a=>a.id===b.dataset.editAuction)));view.querySelector('[data-export]').onclick=()=>openExportDialog('Auction Results',lots,['auction_title','lot_number','vehicle_id','starting_bid','reserve_price','current_bid','bid_count','status','starts_at','ends_at']);
}
function openAuctionEditor(a=null){
  const dlg=document.createElement('dialog');dlg.className='admin-dialog auction-dialog';const local=(v)=>{if(!v)return'';const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
  dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">${a?'Edit auction':'New auction'}</p><h2>${esc(a?.title||'Create auction')}</h2></div><button data-close>${icon('close')}</button></div><form><div class="form-grid-v3"><label class="full">Auction title<input name="title" required value="${esc(a?.title||'')}"></label><label class="full">Description<textarea name="description" rows="3">${esc(a?.description||'')}</textarea></label><label>Starts<input name="starts_at" type="datetime-local" required value="${local(a?.starts_at)}"></label><label>Ends<input name="ends_at" type="datetime-local" required value="${local(a?.ends_at)}"></label><label>Bid increment (R)<input name="bid_increment" type="number" min="1" required value="${esc(a?.bid_increment||1000)}"></label><label>Anti-sniping window (seconds)<input name="anti_snipe_seconds" type="number" min="0" value="${esc(a?.anti_snipe_seconds||60)}"></label><label>Extension (seconds)<input name="extension_seconds" type="number" min="0" value="${esc(a?.extension_seconds||120)}"></label><label>Status<select name="status"><option ${a?.status==='draft'?'selected':''}>draft</option><option ${a?.status==='scheduled'?'selected':''}>scheduled</option><option ${a?.status==='live'?'selected':''}>live</option><option ${a?.status==='closed'?'selected':''}>closed</option></select></label><label class="check-label"><input name="published" type="checkbox" ${a?.published?'checked':''}>Published</label></div><section class="lot-editor"><div class="section-title"><div><h3>Auction lots</h3><p>Assign vehicles after saving. Existing bid activity is never fabricated or reset.</p></div></div><div data-lots>${a?renderLotEditorRows(a):'<p>Save the auction first to assign vehicles.</p>'}</div></section><div class="dialog-actions"><button type="button" class="button-v3 secondary" data-close>Cancel</button><button class="button-v3">Save auction</button></div><p role="status"></p></form>`;document.body.append(dlg);dlg.showModal();dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>{dlg.close();dlg.remove()});const form=dlg.querySelector('form');bindLotActions(dlg,a);
  form.onsubmit=async e=>{e.preventDefault();const s=form.querySelector('[role=status]'),fd=new FormData(form);s.textContent='Saving auction…';try{const body={title:String(fd.get('title')).trim(),description:String(fd.get('description')||'').trim()||null,starts_at:new Date(fd.get('starts_at')).toISOString(),ends_at:new Date(fd.get('ends_at')).toISOString(),bid_increment:Number(fd.get('bid_increment')||1000),anti_snipe_seconds:Number(fd.get('anti_snipe_seconds')||0),extension_seconds:Number(fd.get('extension_seconds')||0),status:fd.get('status'),published:form.published.checked,updated_at:new Date().toISOString()};let id=a?.id;if(id)await api(`auctions?id=eq.${id}`,{method:'PATCH',prefer:'return=minimal',body});else{id=(await api('auctions',{method:'POST',body:{...body,created_by:state.session.user.id}}))[0].id;}toast('Auction saved');await refreshAll();dlg.close();dlg.remove();renderAuctions()}catch(err){s.textContent='Could not save the auction.'}};
}
function renderLotEditorRows(a){return `<div class="lot-editor-list">${(a.auction_lots||[]).map(l=>{const v=state.vehicles.find(x=>x.id===l.vehicle_id);return `<div><span>Lot ${esc(l.lot_number)}</span><strong>${esc(v?`${v.year} ${v.make} ${v.model}`:'Vehicle')}</strong><small>Start ${money(l.starting_bid)} · Current ${money(l.current_bid||l.starting_bid)} · ${num(l.bid_count||0)} bids</small></div>`}).join('')||'<p>No lots assigned yet.</p>'}</div><button type="button" class="button-v3 secondary" data-add-lot>${icon('plus')}Add lot</button>`}
function bindLotActions(dlg,a){dlg.querySelector('[data-add-lot]')?.addEventListener('click',()=>openLotDialog(a,dlg));}
function openLotDialog(a,parent){const dlg=document.createElement('dialog');dlg.className='admin-dialog small';const used=new Set((a.auction_lots||[]).map(l=>l.vehicle_id));dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">Auction lot</p><h2>Add vehicle</h2></div><button data-close>${icon('close')}</button></div><form><label>Vehicle<select name="vehicle_id" required><option value="">Choose a vehicle</option>${state.vehicles.filter(v=>!used.has(v.id)).map(v=>`<option value="${v.id}">${esc(v.year)} ${esc(v.make)} ${esc(v.model)} · ${money(v.price)}</option>`).join('')}</select></label><label>Lot number<input name="lot_number" type="number" min="1" required value="${(a.auction_lots||[]).length+1}"></label><label>Starting bid<input name="starting_bid" type="number" min="0" required></label><label>Reserve price<input name="reserve_price" type="number" min="0"></label><button class="button-v3">Add lot</button><p role="status"></p></form>`;document.body.append(dlg);dlg.showModal();dlg.querySelector('[data-close]').onclick=()=>{dlg.close();dlg.remove()};dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f),s=f.querySelector('[role=status]');try{await api('auction_lots',{method:'POST',body:{auction_id:a.id,vehicle_id:fd.get('vehicle_id'),lot_number:Number(fd.get('lot_number')),starting_bid:Number(fd.get('starting_bid')),reserve_price:Number(fd.get('reserve_price')||0)||null,current_bid:null,bid_count:0,status:'scheduled'}});toast('Auction lot added');await refreshAll();dlg.close();dlg.remove();parent.close();parent.remove();openAuctionEditor(state.auctions.find(x=>x.id===a.id))}catch(err){s.textContent='Could not add this lot.'}}}

function renderCustomers(){
  const view=root.querySelector('#admin-view'); const all=[...state.leads.general.map(x=>({...x,_type:'General'})),...state.leads.finance.map(x=>({...x,_type:'Finance'})),...state.leads.trade.map(x=>({...x,_type:'Trade-In'}))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  view.innerHTML=`${pageHead('Customers & leads','Customer activity','Search every enquiry and move directly into the relevant customer conversation.',`<button class="button-v3 secondary" data-export>${icon('download')}Export</button>`)}<section class="toolbar-v3"><label class="toolbar-search">${icon('search')}<input type="search" data-search placeholder="Search name, email or phone"></label><select data-type><option value="">All enquiry types</option><option>General</option><option>Finance</option><option>Trade-In</option></select></section><div class="customer-cards" data-list></div>`;
  const search=view.querySelector('[data-search]'),type=view.querySelector('[data-type]'),list=view.querySelector('[data-list]');const draw=()=>{const q=search.value.toLowerCase(),t=type.value;const rows=all.filter(x=>(!q||`${x.name||''} ${x.email||''} ${x.phone||''}`.toLowerCase().includes(q))&&(!t||x._type===t));list.innerHTML=rows.map(x=>`<article><div class="customer-avatar">${esc(initials(x.name||'Customer'))}</div><div><span>${esc(x._type)}</span><h3>${esc(x.name||'Customer')}</h3><p>${esc(x.phone||'')}${x.email?` · ${esc(x.email)}`:''}</p><small>${esc(fmtDate(x.created_at))}</small></div><div class="customer-actions"><a href="tel:${esc(x.phone||'')}" title="Call">Call</a>${x.email?`<a href="mailto:${esc(x.email)}" title="Email">Email</a>`:''}</div></article>`).join('')||emptyState('No matching enquiries','New customer activity will appear here automatically.');list.dataset.ids=JSON.stringify(rows.map(x=>x.id))};search.oninput=draw;type.onchange=draw;draw();view.querySelector('[data-export]').onclick=()=>{const ids=JSON.parse(list.dataset.ids||'[]');openExportDialog('Customer Leads',all.filter(x=>ids.includes(x.id)),['_type','name','email','phone','status','message','created_at'])};
}
function renderFinance(){ const view=root.querySelector('#admin-view'),rows=state.leads.finance;view.innerHTML=`${pageHead('Finance','Finance enquiries','A focused view of customers asking about vehicle affordability and finance.',`<button class="button-v3 secondary" data-export>${icon('download')}Export</button>`)}${renderLeadTable(rows,'finance')}`;view.querySelector('[data-export]').onclick=()=>openExportDialog('Finance Enquiries',rows,['name','email','phone','vehicle_id','monthly_budget','deposit_amount','status','message','created_at']) }
function renderTrade(){ const view=root.querySelector('#admin-view'),rows=state.leads.trade;view.innerHTML=`${pageHead('Trade-Ins','Trade-in enquiries','Review vehicles customers want to trade or sell to Romeo Auto Net.',`<button class="button-v3 secondary" data-export>${icon('download')}Export</button>`)}${renderLeadTable(rows,'trade')}`;view.querySelector('[data-export]').onclick=()=>openExportDialog('Trade-In Enquiries',rows,['name','email','phone','vehicle_make','vehicle_model','vehicle_year','mileage','registration','status','message','created_at']) }
function renderLeadTable(rows,type){return `<div class="table-card"><div class="table-scroll"><table class="data-table modern"><thead><tr><th>Customer</th><th>${type==='finance'?'Budget / deposit':'Vehicle'}</th><th>Status</th><th>Received</th></tr></thead><tbody>${rows.map(x=>`<tr><td><strong>${esc(x.name||'Customer')}</strong><small>${esc(x.phone||'')}${x.email?` · ${esc(x.email)}`:''}</small></td><td>${type==='finance'?`<strong>${x.monthly_budget?money(x.monthly_budget):'—'}</strong><small>Deposit ${x.deposit_amount?money(x.deposit_amount):'—'}</small>`:`<strong>${esc(x.vehicle_year||'')} ${esc(x.vehicle_make||'')} ${esc(x.vehicle_model||'')}</strong><small>${num(x.mileage||0)} km</small>`}</td><td>${statusPill(x.status||'new')}</td><td>${esc(fmtDate(x.created_at))}</td></tr>`).join('')||`<tr><td colspan="4">${emptyState('Nothing here yet','New enquiries will appear automatically.')}</td></tr>`}</tbody></table></div></div>`}

function renderContent(){
  const view=root.querySelector('#admin-view');view.innerHTML=`${pageHead('Content','News, guides & homepage banners','Publish customer-facing articles and manage up to ${Number(state.settings.max_banner_images||10)} homepage hero images.',`<button class="button-v3" data-new-post>${icon('plus')}New article</button>`)}
  <section class="content-grid"><article class="panel-v3"><div class="panel-title"><div><p>Homepage</p><h2>Hero banners</h2></div><span>${state.banners.length}/${Number(state.settings.max_banner_images||10)}</span></div><div class="banner-manager">${state.banners.map((b,i)=>`<div><img src="${CFG.url}/storage/v1/object/public/${CFG.bucket}/${b.image_path}" alt="${esc(b.alt_text)}"><div><strong>${esc(b.title||`Banner ${i+1}`)}</strong><small>${b.active?'Visible':'Hidden'} · ${fileSize(b.file_size)}</small></div><div class="icon-actions"><button title="Toggle visibility" data-banner-toggle="${b.id}">${icon('eye')}</button><button class="danger-icon" title="Delete" data-banner-delete="${b.id}">${icon('trash')}</button></div></div>`).join('')||'<p class="muted">No custom banners yet. The homepage will use its built-in hero until you add one.</p>'}</div><label class="upload-button wide ${state.banners.length>=Number(state.settings.max_banner_images||10)?'disabled':''}">${icon('upload')}Add banner images<input type="file" data-banner-files accept="image/jpeg,image/png,image/webp" multiple hidden ${state.banners.length>=Number(state.settings.max_banner_images||10)?'disabled':''}></label><p class="form-note">You can keep up to ${Number(state.settings.max_banner_images||10)} active banner images. High-resolution images should be compressed before upload so the app stays fast.</p><div data-capacity></div></article>
  <article class="panel-v3"><div class="panel-title"><div><p>Customer stories</p><h2>Articles & guides</h2></div><span>${state.posts.filter(p=>p.status==='published').length} published</span></div><div class="post-list">${state.posts.map(p=>`<button data-edit-post="${p.id}"><span>${statusPill(p.status)}</span><div><strong>${esc(p.title)}</strong><p>${esc(p.category)} · ${esc(p.author_name||'Romeo Auto Net')}</p><small>${esc(fmtDate(p.updated_at))}</small></div>${icon('chevron')}</button>`).join('')||'<p class="muted">No articles yet.</p>'}</div></article></section>`;
  drawCapacityWarning(view.querySelector('[data-capacity]'));view.querySelector('[data-new-post]').onclick=()=>openPostEditor();view.querySelectorAll('[data-edit-post]').forEach(b=>b.onclick=()=>openPostEditor(state.posts.find(p=>p.id===b.dataset.editPost)));view.querySelector('[data-banner-files]')?.addEventListener('change',e=>uploadBanners(e.target.files));view.querySelectorAll('[data-banner-toggle]').forEach(b=>b.onclick=async()=>{const item=state.banners.find(x=>x.id===b.dataset.bannerToggle);await api(`site_banners?id=eq.${item.id}`,{method:'PATCH',prefer:'return=minimal',body:{active:!item.active,updated_at:new Date().toISOString()}});await refreshAll();renderContent()});view.querySelectorAll('[data-banner-delete]').forEach(b=>b.onclick=()=>deleteBanner(b.dataset.bannerDelete));
}
async function uploadBanners(files){ const max=Number(state.settings.max_banner_images||10),remaining=max-state.banners.length;if(files.length>remaining){toast(`You can add ${remaining} more banner image${remaining===1?'':'s'} before reaching the current limit.`,'error');return} const u=mediaUsage();const selected=[...files].reduce((s,f)=>s+f.size,0);if((u.bytes+selected)>u.limit*1.05&&!confirm('These images will push media usage above the recommended working allowance. Continue anyway?'))return;try{for(const file of files){const safe=file.name.toLowerCase().replace(/[^a-z0-9.]+/g,'-');const path=`site/banners/${Date.now()}-${Math.random().toString(36).slice(2,7)}-${safe}`;const encoded=path.split('/').map(encodeURIComponent).join('/');const r=await fetch(`${CFG.url}/storage/v1/object/${CFG.bucket}/${encoded}`,{method:'POST',headers:{apikey:CFG.key,Authorization:`Bearer ${state.session.access_token}`,'Content-Type':file.type||'image/jpeg','x-upsert':'false'},body:file});if(!r.ok)throw Error(await r.text());await api('site_banners',{method:'POST',prefer:'return=minimal',body:{title:file.name.replace(/\.[^.]+$/,''),image_path:path,alt_text:'Romeo Auto Net featured vehicle',sort_order:state.banners.length,active:true,file_size:file.size,mime_type:file.type||null,created_by:state.session.user.id}});state.banners.push({})}toast('Banner images added');await refreshAll();renderContent()}catch(err){toast('Banner upload failed','error')}}
async function deleteBanner(id){const b=state.banners.find(x=>x.id===id);if(!b||!confirm('Delete this banner image?'))return;try{const encoded=b.image_path.split('/').map(encodeURIComponent).join('/');await fetch(`${CFG.url}/storage/v1/object/${CFG.bucket}/${encoded}`,{method:'DELETE',headers:{apikey:CFG.key,Authorization:`Bearer ${state.session.access_token}`}});await api(`site_banners?id=eq.${id}`,{method:'DELETE',prefer:'return=minimal'});toast('Banner deleted');await refreshAll();renderContent()}catch{toast('Banner could not be deleted','error')}}
function openPostEditor(p=null){const dlg=document.createElement('dialog');dlg.className='admin-dialog post-dialog';dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">${p?'Edit article':'New article'}</p><h2>${esc(p?.title||'Create customer content')}</h2></div><button data-close>${icon('close')}</button></div><form><div class="form-grid-v3"><label class="full">Title<input name="title" required value="${esc(p?.title||'')}"></label><label>Web address<input name="slug" required value="${esc(p?.slug||'')}"></label><label>Category<input name="category" value="${esc(p?.category||'News')}"></label><label>Author<input name="author_name" value="${esc(p?.author_name||state.profile?.display_name||'Romeo Auto Net')}"></label><label>Status<select name="status"><option value="draft" ${p?.status==='draft'?'selected':''}>Draft</option><option value="published" ${p?.status==='published'?'selected':''}>Published</option><option value="archived" ${p?.status==='archived'?'selected':''}>Archived</option></select></label><label class="full">Summary<textarea name="excerpt" rows="3">${esc(p?.excerpt||'')}</textarea></label><label class="full">Article content<textarea name="body" rows="14" required>${esc(p?.body||'')}</textarea></label></div><div class="dialog-actions"><button type="button" class="button-v3 secondary" data-close>Cancel</button>${p?'<button type="button" class="button-v3 danger" data-delete>Delete</button>':''}<button class="button-v3">Save article</button></div><p role="status"></p></form>`;document.body.append(dlg);dlg.showModal();dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>{dlg.close();dlg.remove()});const form=dlg.querySelector('form');form.title.addEventListener('input',()=>{if(!p&&!form.slug.dataset.touched)form.slug.value=slugify(form.title.value)});form.slug.addEventListener('input',()=>form.slug.dataset.touched='1');dlg.querySelector('[data-delete]')?.addEventListener('click',async()=>{if(!confirm('Delete this article?'))return;await api(`blog_posts?id=eq.${p.id}`,{method:'DELETE',prefer:'return=minimal'});toast('Article deleted');await refreshAll();dlg.close();dlg.remove();renderContent()});form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),s=form.querySelector('[role=status]');try{const status=fd.get('status'),body={title:String(fd.get('title')).trim(),slug:slugify(fd.get('slug')),category:String(fd.get('category')||'News').trim(),author_name:String(fd.get('author_name')||'Romeo Auto Net').trim(),excerpt:String(fd.get('excerpt')||'').trim()||null,body:String(fd.get('body')||'').trim(),status,published_at:status==='published'?(p?.published_at||new Date().toISOString()):null,updated_by:state.session.user.id,updated_at:new Date().toISOString()};if(p)await api(`blog_posts?id=eq.${p.id}`,{method:'PATCH',prefer:'return=minimal',body});else await api('blog_posts',{method:'POST',body:{...body,created_by:state.session.user.id}});toast('Article saved');await refreshAll();dlg.close();dlg.remove();renderContent()}catch(err){s.textContent='Could not save this article.'}}}

function latestStaffActivity(email){return state.audit.find(a=>String(a.actor_email||'').toLowerCase()===String(email).toLowerCase())}
function renderStaff(){ const view=root.querySelector('#admin-view');if(state.profile.role!=='admin'){view.innerHTML=pageHead('Staff','Administrator access required','Only administrators can manage staff access.');return}
  view.innerHTML=`${pageHead('Access control','Staff accounts','Authorise the right people, choose their role and review their latest recorded activity.',`<button class="button-v3" data-add-staff>${icon('plus')}Add staff</button>`)}<div class="staff-grid-v3">${state.staff.map(s=>{const last=latestStaffActivity(s.email);return `<article><div class="staff-card-main"><span class="profile-avatar normal">${esc(initials(s.display_name||s.email))}</span><div><strong>${esc(s.display_name||'Staff member')}</strong><p>${esc(s.email)}</p><small>${s.protected?'Protected owner':'Authorised staff'}</small></div></div><div class="staff-meta"><span>Role <b>${esc(s.role)}</b></span><span>Latest activity <b>${esc(last?relativeTime(last.created_at):'No recorded activity')}</b></span></div><div class="staff-actions"><select data-role-email="${esc(s.email)}" ${s.protected?'disabled':''}><option value="editor" ${s.role==='editor'?'selected':''}>Editor</option><option value="admin" ${s.role==='admin'?'selected':''}>Administrator</option></select>${s.protected?'<span class="protected-badge">Protected</span>':`<button class="danger-icon labeled" data-remove-staff="${esc(s.email)}">${icon('trash')}Remove</button>`}</div></article>`}).join('')}</div>`;
  view.querySelector('[data-add-staff]').onclick=()=>openStaffDialog();view.querySelectorAll('[data-role-email]').forEach(sel=>sel.onchange=async()=>{try{await api(`staff_access?email=eq.${encodeURIComponent(sel.dataset.roleEmail)}`,{method:'PATCH',prefer:'return=minimal',body:{role:sel.value,updated_at:new Date().toISOString()}});toast('Staff role updated');await refreshAll();renderStaff()}catch{toast('Role could not be updated','error')}});view.querySelectorAll('[data-remove-staff]').forEach(b=>b.onclick=async()=>{if(!confirm(`Remove access for ${b.dataset.removeStaff}?`))return;try{await api(`staff_access?email=eq.${encodeURIComponent(b.dataset.removeStaff)}`,{method:'DELETE',prefer:'return=minimal'});toast('Staff access removed');await refreshAll();renderStaff()}catch{toast('Staff access could not be removed','error')}})
}
function openStaffDialog(){const dlg=document.createElement('dialog');dlg.className='admin-dialog small';dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">Staff access</p><h2>Add staff member</h2></div><button data-close>${icon('close')}</button></div><form><label>Name<input name="display_name" required placeholder="Staff name"></label><label>Email<input name="email" type="email" required placeholder="name@example.com"></label><label>Role<select name="role"><option value="editor">Editor — day-to-day operations</option><option value="admin">Administrator — includes access control</option></select></label><div class="dialog-actions"><button type="button" class="button-v3 secondary" data-close>Cancel</button><button class="button-v3">Authorise email</button></div><p role="status"></p></form>`;document.body.append(dlg);dlg.showModal();dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>{dlg.close();dlg.remove()});dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f),s=f.querySelector('[role=status]');try{await api('staff_access',{method:'POST',body:{email:String(fd.get('email')).trim().toLowerCase(),display_name:String(fd.get('display_name')).trim(),role:fd.get('role'),protected:false}});toast('Staff access added');await refreshAll();dlg.close();dlg.remove();renderStaff()}catch(err){s.textContent='Could not add this staff member. The email may already be authorised.'}}}

function renderReports(){
  const view=root.querySelector('#admin-view');const stockValue=state.vehicles.filter(v=>v.published&&v.status==='available').reduce((s,v)=>s+Number(v.price||0),0);const reports=[
    ['Inventory report','Current stock, price, mileage, visibility and status.','inventory'],['Stock ageing','Vehicles grouped by time in inventory.','ageing'],['Customer enquiries','General customer contacts and vehicle enquiries.','customers'],['Finance enquiries','Finance interest, budgets and deposits.','finance'],['Trade-in enquiries','Vehicles offered for trade or sale.','trade'],['Auction results','Auction lots, live bid totals and outcomes.','auctions'],['Staff activity','Recent actions grouped by staff member.','staff'],['Audit log','Complete searchable operating history.','audit']
  ];
  view.innerHTML=`${pageHead('Reports','Reports & data exports','Create branded PDF reports or portable CSV/JSON/Excel-compatible files from your real operating data.')}<section class="report-summary"><article><span>Current stock value</span><strong>${money(stockValue)}</strong></article><article><span>Vehicles</span><strong>${num(state.vehicles.length)}</strong></article><article><span>Enquiries</span><strong>${num(state.leads.general.length+state.leads.finance.length+state.leads.trade.length)}</strong></article><article><span>Audit entries</span><strong>${num(state.audit.length)}</strong></article></section><div class="report-grid">${reports.map(([title,copy,type])=>`<article>${icon(type==='auctions'?'gavel':type==='audit'?'audit':type==='staff'?'staff':type==='finance'?'finance':type==='trade'?'trade':type==='customers'?'users':'report')}<div><h2>${esc(title)}</h2><p>${esc(copy)}</p></div><button data-report="${type}">${icon('download')}Export</button></article>`).join('')}</div>`;
  view.querySelectorAll('[data-report]').forEach(b=>b.onclick=()=>exportReportType(b.dataset.report));
}
function exportReportType(type){
  if(type==='inventory')return openExportDialog('Inventory Report',state.vehicles,['stock_number','year','make','model','variant','price','mileage','transmission','fuel','body_type','status','published','created_at']);
  if(type==='ageing'){const now=Date.now(),rows=state.vehicles.map(v=>({...v,age_days:Math.max(0,Math.floor((now-new Date(v.created_at).getTime())/86400000))}));return openExportDialog('Stock Ageing Report',rows,['stock_number','year','make','model','price','status','age_days','created_at'])}
  if(type==='customers')return openExportDialog('Customer Enquiries',state.leads.general,['name','email','phone','enquiry_type','status','message','created_at']);
  if(type==='finance')return openExportDialog('Finance Enquiries',state.leads.finance,['name','email','phone','vehicle_id','monthly_budget','deposit_amount','status','created_at']);
  if(type==='trade')return openExportDialog('Trade-In Enquiries',state.leads.trade,['name','email','phone','vehicle_make','vehicle_model','vehicle_year','mileage','registration','status','created_at']);
  if(type==='auctions'){const rows=state.auctions.flatMap(a=>(a.auction_lots||[]).map(l=>({...l,auction_title:a.title,starts_at:a.starts_at,ends_at:a.ends_at})));return openExportDialog('Auction Results',rows,['auction_title','lot_number','vehicle_id','starting_bid','reserve_price','current_bid','bid_count','status','starts_at','ends_at'])}
  if(type==='staff')return openExportDialog('Staff Activity',state.audit.filter(a=>a.actor_email),['actor_name','actor_email','action','category','entity_label','message','created_at']);
  if(type==='audit')return openExportDialog('Audit Log',state.audit,['actor_name','actor_email','action','category','entity_type','entity_label','message','created_at']);
}

function renderAudit(){
  const view=root.querySelector('#admin-view');view.innerHTML=`${pageHead('Audit log','Operational history','Search who did what, where it happened and exactly when it happened.',`<button class="button-v3 secondary" data-export>${icon('download')}Export filtered</button>`)}<section class="toolbar-v3"><label class="toolbar-search">${icon('search')}<input type="search" data-search placeholder="Search action, person, vehicle or message"></label><select data-category><option value="">All activity</option>${['inventory','auctions','leads','finance','trade_ins','staff','content','system'].map(x=>`<option value="${x}">${x.replace('_',' ')}</option>`).join('')}</select><select data-range><option value="all">All time</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></section><div class="audit-timeline" data-list></div>`;
  const search=view.querySelector('[data-search]'),category=view.querySelector('[data-category]'),range=view.querySelector('[data-range]'),list=view.querySelector('[data-list]');let filtered=[];const draw=()=>{const q=search.value.toLowerCase(),c=category.value,days=range.value==='all'?Infinity:Number(range.value);filtered=state.audit.filter(a=>(!q||`${a.actor_name||''} ${a.actor_email||''} ${a.message||''} ${a.entity_label||''}`.toLowerCase().includes(q))&&(!c||a.category===c)&&(days===Infinity||(Date.now()-new Date(a.created_at).getTime())<=days*86400000));list.innerHTML=filtered.map(a=>`<article><div class="audit-marker">${icon(a.category==='auctions'?'gavel':a.category==='staff'?'staff':a.category==='content'?'content':a.category==='finance'?'finance':a.category==='trade_ins'?'trade':'car')}</div><div><div class="audit-title"><strong>${esc(a.message)}</strong>${statusPill(a.category)}</div><p>${esc(a.actor_name||a.actor_email||'Romeo Auto Net')} · ${esc(a.entity_label||a.entity_type||'')}</p><time>${esc(fmtDate(a.created_at))}</time></div>${a.route?`<button data-route="${esc(a.route)}">Open ${icon('chevron')}</button>`:''}</article>`).join('')||emptyState('No activity found','Adjust the search or filters.');list.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>switchView(b.dataset.route));};[search,category,range].forEach(x=>x.addEventListener(x.tagName==='INPUT'?'input':'change',draw));draw();view.querySelector('[data-export]').onclick=()=>openExportDialog('Audit Log',filtered,['actor_name','actor_email','action','category','entity_type','entity_label','message','created_at']);
}

function renderSettings(){
  const view=root.querySelector('#admin-view'),s=state.settings||{},p=state.notificationPrefs||{},u=mediaUsage(),warn=Number(s.media_warning_percent||70),critical=Number(s.media_critical_percent||85),tone=u.percent>=critical?'critical':u.percent>=warn?'warning':'good';
  view.innerHTML=`${pageHead('Settings','Marketplace settings','Control customer-facing features, personal notifications and media capacity in one place.')}
  <section class="settings-sections">
    <article class="settings-card"><div class="settings-card-head"><div><p>Notifications</p><h2>What you want to hear about</h2></div><label class="switch-v3"><input type="checkbox" data-pref="enabled" ${p.enabled!==false?'checked':''}><span></span></label></div><div class="preference-list">${[['inventory','Inventory changes'],['auctions','Auction activity'],['leads','Customer enquiries'],['finance','Finance enquiries'],['trade_ins','Trade-ins'],['staff','Staff & access'],['content','Content changes'],['system','System notices']].map(([key,label])=>`<label><span>${esc(label)}</span><input type="checkbox" data-pref="${key}" ${p[key]!==false?'checked':''}></label>`).join('')}</div></article>
    <article class="settings-card"><div class="settings-card-head"><div><p>Media capacity</p><h2>${u.percent}% used</h2></div><strong class="capacity-status ${tone}">${tone==='good'?'Healthy':tone==='warning'?'Keep an eye on it':'Action recommended'}</strong></div><div class="capacity-large"><div><i style="width:${u.percent}%"></i></div><div><span>${fileSize(u.bytes)} used</span><span>Recommended working allowance ${fileSize(u.limit)}</span></div></div><p class="settings-help">Keeping photos compressed improves page speed and leaves room for future stock. If usage becomes high, remove unused media or contact your platform administrator before adding large volumes of images or video.</p></article>
    <article class="settings-card"><div class="settings-card-head"><div><p>Marketplace</p><h2>Customer-facing controls</h2></div></div><div class="toggle-list"><label><span><strong>Auctions</strong><small>Show the public auction experience.</small></span><input type="checkbox" data-setting="auctions_enabled" ${s.auctions_enabled?'checked':''}></label><label><span><strong>News & guides</strong><small>Show published articles to customers.</small></span><input type="checkbox" data-setting="blog_enabled" ${s.blog_enabled!==false?'checked':''}></label></div></article>
    <article class="settings-card"><div class="settings-card-head"><div><p>Business defaults</p><h2>Locale & presentation</h2></div></div><div class="settings-facts"><div><span>Currency</span><strong>${esc(s.currency||'ZAR')}</strong></div><div><span>Timezone</span><strong>South Africa</strong></div><div><span>Homepage banners</span><strong>Up to ${Number(s.max_banner_images||10)}</strong></div></div></article>
  </section>`;
  view.querySelectorAll('[data-pref]').forEach(i=>i.onchange=async()=>{try{await api(`notification_preferences?user_id=eq.${state.session.user.id}`,{method:'PATCH',prefer:'return=minimal',body:{[i.dataset.pref]:i.checked,updated_at:new Date().toISOString()}});state.notificationPrefs[i.dataset.pref]=i.checked;toast('Notification preference updated');updateNotificationUI()}catch{toast('Preference could not be updated','error')}});
  view.querySelectorAll('[data-setting]').forEach(i=>i.onchange=async()=>{if(state.profile.role!=='admin'){i.checked=!i.checked;toast('Administrator access required','error');return}try{await api('site_settings?id=eq.1',{method:'PATCH',prefer:'return=minimal',body:{[i.dataset.setting]:i.checked,updated_at:new Date().toISOString()}});state.settings[i.dataset.setting]=i.checked;toast('Setting updated')}catch{i.checked=!i.checked;toast('Setting could not be updated','error')}})
}

function openExportDialog(title,rows,columns){
  const dlg=document.createElement('dialog');dlg.className='admin-dialog export-dialog';dlg.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">Download</p><h2>${esc(title)}</h2></div><button data-close>${icon('close')}</button></div><div class="export-summary"><strong>${num(rows.length)} records</strong><span>Generated using the current view and filters.</span></div><div class="export-options"><button data-format="pdf"><span>${icon('report')}</span><div><strong>Branded PDF</strong><small>Logo, report title, generated date/time and pages.</small></div></button><button data-format="csv"><span>${icon('download')}</span><div><strong>CSV</strong><small>Portable data for migration and spreadsheets.</small></div></button><button data-format="xls"><span>${icon('report')}</span><div><strong>Excel-compatible</strong><small>Branded table for Microsoft Excel and similar apps.</small></div></button><button data-format="json"><span>{ }</span><div><strong>JSON</strong><small>Structured data for technical migration or backup.</small></div></button></div><p class="export-note">CSV is a plain-data format and cannot contain an image. Branded visual reports are provided in PDF and Excel-compatible formats.</p>`;document.body.append(dlg);dlg.showModal();dlg.querySelector('[data-close]').onclick=()=>{dlg.close();dlg.remove()};dlg.querySelectorAll('[data-format]').forEach(b=>b.onclick=async()=>{try{const format=b.dataset.format;if(format==='csv')downloadCSV(title,rows,columns);if(format==='json')downloadJSON(title,rows,columns);if(format==='xls')await downloadXLS(title,rows,columns);if(format==='pdf')await downloadPDF(title,rows,columns);await api('export_history',{method:'POST',prefer:'return=minimal',body:{requested_by:state.session.user.id,export_type:title,format,filters:{view:state.view},row_count:rows.length}});await logClientAction('export','system',`${title} was exported as ${format.toUpperCase()}.`,'reports',null,null,title,{format,row_count:rows.length});toast(`${title} downloaded`);dlg.close();dlg.remove()}catch(err){console.error(err);toast('Export could not be created','error')}})
}
function downloadBlob(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function safeName(s){return slugify(s)||'romeo-export'}
function csvCell(v){const s=String(v??'');return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}
function downloadCSV(title,rows,columns){const csv=[columns.join(','),...rows.map(r=>columns.map(c=>csvCell(r[c])).join(','))].join('\r\n');downloadBlob(`${safeName(title)}-${new Date().toISOString().slice(0,10)}.csv`,new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))}
function downloadJSON(title,rows,columns){const data=rows.map(r=>Object.fromEntries(columns.map(c=>[c,r[c]])));downloadBlob(`${safeName(title)}-${new Date().toISOString().slice(0,10)}.json`,new Blob([JSON.stringify({company:'Romeo Auto Net',report:title,generated_at:new Date().toISOString(),records:data},null,2)],{type:'application/json'}))}
async function imageDataURL(path){const r=await fetch(path);const b=await r.blob();return await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(b)})}
async function downloadXLS(title,rows,columns){const logo=await imageDataURL('assets/brand/logo-original-clean.png');const html=`<html><head><meta charset="utf-8"></head><body><table><tr><td colspan="${columns.length}"><img src="${logo}" width="240"></td></tr><tr><td colspan="${columns.length}"><h1>${esc(title)}</h1><p>Generated ${esc(fmtDate(new Date()))}</p></td></tr><tr>${columns.map(c=>`<th>${esc(c.replace(/_/g,' '))}</th>`).join('')}</tr>${rows.map(r=>`<tr>${columns.map(c=>`<td>${esc(r[c]??'')}</td>`).join('')}</tr>`).join('')}</table></body></html>`;downloadBlob(`${safeName(title)}-${new Date().toISOString().slice(0,10)}.xls`,new Blob([html],{type:'application/vnd.ms-excel'}))}

// Minimal branded PDF writer using built-in PDF fonts and the Romeo report JPEG.
function latinBytes(str){const out=[];for(const ch of String(str)){const code=ch.codePointAt(0);out.push(code>=32&&code<=126?code:code===10?10:45)}return new Uint8Array(out)}
function concatBytes(parts){let n=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(n),o=0;for(const p of parts){out.set(p,o);o+=p.length}return out}
function pdfEscape(s){return String(s??'').replace(/[^\x20-\x7E]/g,'-').replace(/([\\()])/g,'\\$1')}
function wrapText(s,max=88){const words=String(s??'').replace(/\s+/g,' ').trim().split(' ');const lines=[];let line='';for(const w of words){if((line+' '+w).trim().length>max){if(line)lines.push(line);line=w}else line=(line+' '+w).trim()}if(line)lines.push(line);return lines.length?lines:[''];}
async function downloadPDF(title,rows,columns){
  const imgRes=await fetch('assets/brand/logo-report.jpg');const img=new Uint8Array(await imgRes.arrayBuffer());const W=900,H=355;
  const bodyLines=[];rows.forEach((r,i)=>{const pieces=columns.map(c=>`${c.replace(/_/g,' ')}: ${r[c]??''}`).join('   |   ');wrapText(pieces,92).forEach((x,j)=>bodyLines.push(`${j===0?`${i+1}. `:'   '}${x}`));bodyLines.push('')});if(!bodyLines.length)bodyLines.push('No records matched this report.');
  const perPage=42,pages=[];for(let i=0;i<bodyLines.length;i+=perPage)pages.push(bodyLines.slice(i,i+perPage));
  const objects=[];const add=bytes=>{objects.push(bytes);return objects.length};
  const catalog=add(null),pagesObj=add(null),font=add(latinBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')),fontBold=add(latinBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'));
  const imageObj=add(concatBytes([latinBytes(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`),img,latinBytes('\nendstream')]));
  const pageIds=[];
  pages.forEach((lines,pi)=>{const cmds=[];cmds.push('q 160 0 0 63 38 752 cm /Im1 Do Q');cmds.push(`BT /F2 17 Tf 38 728 Td (${pdfEscape(title)}) Tj ET`);cmds.push(`BT /F1 8 Tf 38 710 Td (Romeo Auto Net  |  Generated ${pdfEscape(fmtDate(new Date()))}) Tj ET`);cmds.push('0.75 w 38 699 m 557 699 l S');let y=682;lines.forEach(line=>{cmds.push(`BT /F1 8.2 Tf 38 ${y} Td (${pdfEscape(line)}) Tj ET`);y-=14});cmds.push(`BT /F1 7.5 Tf 38 28 Td (Romeo Auto Net  |  Page ${pi+1} of ${pages.length}) Tj ET`);const stream=latinBytes(cmds.join('\n'));const contentId=add(concatBytes([latinBytes(`<< /Length ${stream.length} >>\nstream\n`),stream,latinBytes('\nendstream')]));const pageId=add(null);pageIds.push(pageId);objects[pageId-1]=latinBytes(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${font} 0 R /F2 ${fontBold} 0 R >> /XObject << /Im1 ${imageObj} 0 R >> >> /Contents ${contentId} 0 R >>`)});
  objects[catalog-1]=latinBytes(`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`);objects[pagesObj-1]=latinBytes(`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);
  const head=latinBytes('%PDF-1.4\n%ROMEO\n'),parts=[head],offsets=[0],encoder=latinBytes;let offset=head.length;
  objects.forEach((obj,i)=>{offsets.push(offset);const pre=encoder(`${i+1} 0 obj\n`),post=encoder('\nendobj\n');parts.push(pre,obj,post);offset+=pre.length+obj.length+post.length});const xrefOffset=offset;let xref=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;for(let i=1;i<=objects.length;i++)xref+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';xref+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  const pdf=concatBytes([...parts,encoder(xref)]);downloadBlob(`${safeName(title)}-${new Date().toISOString().slice(0,10)}.pdf`,new Blob([pdf],{type:'application/pdf'}));
}

async function renderView(){const view=root.querySelector('#admin-view');if(!view)return;view.innerHTML='<p class="admin-loading">Loading…</p>';try{if(state.view==='overview')await renderOverview();else if(state.view==='inventory')renderInventory();else if(state.view==='auctions')await renderAuctions();else if(state.view==='customers')renderCustomers();else if(state.view==='finance')renderFinance();else if(state.view==='trade')renderTrade();else if(state.view==='content')renderContent();else if(state.view==='staff')renderStaff();else if(state.view==='reports')renderReports();else if(state.view==='audit')renderAudit();else if(state.view==='settings')renderSettings()}catch(err){console.error(err);view.innerHTML=`<div class="admin-error"><h2>This section could not be loaded</h2><p>Please refresh and try again.</p><button class="button-v3" onclick="location.reload()">Reload</button></div>`}}
async function refreshAll(){await loadData();updateNotificationUI()}

function realtime(){
  try{
    const ws=new WebSocket(`${CFG.url.replace('https://','wss://')}/realtime/v1/websocket?apikey=${encodeURIComponent(CFG.key)}&vsn=1.0.0`);state.realtime=ws;let ref=1;
    const tables=['vehicles','vehicle_images','enquiries','finance_enquiries','trade_in_enquiries','auctions','auction_lots','auction_bids','staff_access','audit_logs','notifications','site_banners','blog_posts'];
    ws.onopen=()=>{root.querySelector('[data-sync-label]')&&(root.querySelector('[data-sync-label]').textContent='Live');ws.send(JSON.stringify({topic:'realtime:romeo-operations',event:'phx_join',payload:{config:{broadcast:{self:false},presence:{enabled:false},postgres_changes:tables.map(table=>({event:'*',schema:'public',table}))},access_token:state.session.access_token},ref:String(ref++)}))};
    ws.onmessage=async e=>{try{const m=JSON.parse(e.data);if(m.event==='postgres_changes'){root.querySelector('[data-sync-dot]')?.classList.add('pulse');setTimeout(()=>root.querySelector('[data-sync-dot]')?.classList.remove('pulse'),800);await refreshAll();if(['overview','inventory','auctions','customers','finance','trade','content','staff','audit','settings'].includes(state.view))renderView();updateNotificationUI()}}catch{}};
    ws.onclose=()=>{root.querySelector('[data-sync-label]')&&(root.querySelector('[data-sync-label]').textContent='Reconnecting');setTimeout(realtime,5000)};setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(ref++)}))},25000);
  }catch{setInterval(async()=>{await refreshAll();renderView()},20000)}
}

function login(){
  root.innerHTML=`<section class="staff-login-v3"><div class="login-brand"><img src="assets/brand/logo-original-clean.png" alt="Romeo Auto Net"><span>Staff workspace</span></div><div class="login-copy"><p class="eyebrow">Welcome back</p><h1>Run Romeo Auto Net from one place.</h1><p>Manage vehicles, live auctions, customer enquiries, reports, staff access and day-to-day activity.</p></div><form data-mode="login"><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" minlength="8" required></label><button class="button-v3">Sign in</button><p role="status"></p></form><button class="text-button" data-toggle>First authorised setup</button><a href="index.html">← Back to Romeo Auto Net</a></section>`;
  const form=root.querySelector('form'),toggle=root.querySelector('[data-toggle]');toggle.onclick=()=>{form.dataset.mode=form.dataset.mode==='signup'?'login':'signup';form.querySelector('button').textContent=form.dataset.mode==='signup'?'Create authorised account':'Sign in';toggle.textContent=form.dataset.mode==='signup'?'Back to sign in':'First authorised setup'};form.onsubmit=async e=>{e.preventDefault();const s=form.querySelector('[role=status]');s.textContent='Signing you in…';try{const d=await auth(form.dataset.mode,form.email.value,form.password.value);if(d.access_token){saveSession(d);location.reload()}else s.textContent='Check your email to complete account setup.'}catch(err){s.textContent='Sign-in failed. Check your details and authorised access.'}}
}

async function start(){
  state.session=await validSession(); if(!state.session){login();return}
  try{
    const me=await api(`profiles?select=*&id=eq.${state.session.user.id}`);state.profile=me?.[0];if(!state.profile||!['admin','editor'].includes(state.profile.role))throw Error('This account is not authorised for the Romeo staff workspace.');
    await touchProfile(); await loadData(); layout(); await renderView(); await logClientAction('login','staff',`${state.profile.display_name||state.session.user.email} signed in.`,'staff'); realtime();
  }catch(err){console.error(err);root.innerHTML=`<section class="staff-login-v3"><img src="assets/brand/logo-original-clean.png" alt="Romeo Auto Net"><h1>Access not authorised</h1><p>${esc(err.message)}</p><button class="button-v3" data-signout>Sign out</button></section>`;root.querySelector('[data-signout]').onclick=()=>{saveSession(null);location.reload()}}
}
start();
})();
