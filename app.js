/* Shadow Factions: Nightfall — standalone build (v19 recreation, simplified)
   Arabic-only, RTL. Supabase Auth + cloud-only save in public.profiles
   (snapshot jsonb). No localStorage save of progress — like the Muse build,
   progress lives in the cloud; a signed-out player starts at the login gate.
   Top-up is SIMULATED in this build: no real money moves.
   Real PvP: matchmaking via the Supabase `pvp_queue` table when it exists
   (see supabase/schema.sql). If no real opponent is online within 45s the
   game says so plainly and refunds the entry energy — a bot is NEVER
   presented as a real player; practice-vs-bot is a separate labelled mode. */
(function(){
'use strict';
const D = window.NIGHTFALL_DATA;
const CFG = window.NIGHTFALL_CONFIG || {};
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const hasSupabase = CFG.supabaseUrl && !CFG.supabaseUrl.startsWith('__') && CFG.supabasePublishableKey && !CFG.supabasePublishableKey.startsWith('__');
let sb = null;
if (hasSupabase && window.supabase) sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabasePublishableKey);
let user = null, profile = null, state = null, currentScreen = 'character';
let pvpTimer = null, pvpWaitingSince = null;

function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.remove('hidden'); setTimeout(()=>t.classList.add('hidden'),3200); }
function showModal(html){ $('#modal-body').innerHTML=html; $('#modal').classList.remove('hidden'); }
$('#modal-close').onclick = ()=> $('#modal').classList.add('hidden');
function err(msg){ const e=$('#auth-error'); e.textContent=msg; e.classList.remove('hidden'); }
function showScreen(id){ $$('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }
function fmt(n){ return (n||0).toLocaleString('ar-EG'); }

function defaultState(name, faction){
  return { name, faction, level:1, xp:0, gold:500, shards:20, energy:20, maxEnergy:20, health:100, maxHealth:100,
    stats:{ attack:5, defense:5, speed:5, crit:5, stamina:5 }, inventory:[], equipped:{ weapon:null, armor:null },
    companions:[], activeCompanion:null, hideout:{ vault:1, security:1, altar:1, theme:'قمري بنفسجي' },
    vipUntil:0, passPremium:false, factionCard:0, nameCard:0, nameChangesThisSeason:0, factionChangesThisSeason:0,
    elo:1000, wins:0, losses:0, streak:0, warPoints:0, guild:null, titles:[], activeTitle:'',
    quests:{}, achievements:{}, loginStreak:1, lastLogin:Date.now(), giftCodes:[], inviteCode:'NF-'+Math.random().toString(36).slice(2,7).toUpperCase(),
    legacy:0, king:false, season:1, createdAt:Date.now() };
}
function totalPower(){ if(!state) return 0; let p = state.stats.attack*2 + state.stats.defense + (state.equipped.weapon? (D.weapons.find(w=>w.id===state.equipped.weapon)||{}).power||0:0) + (state.equipped.armor? (D.armors.find(a=>a.id===state.equipped.armor)||{}).power||0:0); return p; }
function gainXp(n){ state.xp += n; const need = state.level*100; if(state.xp>=need){ state.level++; state.xp-=need; state.maxEnergy+=1; toast('🎉 مستوى جديد! أنت الآن مستوى '+state.level); } }
function saveCloud(){
  if(!sb || !user || !state) return Promise.resolve();
  const row = { id:user.id, username:state.name, faction:state.faction, level:state.level, xp:state.xp, gold:state.gold, shards:state.shards, energy:state.energy, health:state.health, stats:state.stats, inventory:state.inventory, snapshot:state, updated_at:new Date().toISOString() };
  return sb.from('profiles').upsert(row).then(({error})=>{
    if(error){ // older table without some columns: retry with reduced row (snapshot only)
      return sb.from('profiles').upsert({ id:user.id, username:state.name, snapshot:state, updated_at:row.updated_at });
    }
  }).catch(()=>{});
}
function renderTop(){
  if(!state) return;
  $('#res-gold').textContent=fmt(state.gold); $('#res-shards').textContent=fmt(state.shards);
  $('#res-energy').textContent=state.energy+'/'+state.maxEnergy; $('#res-health').textContent=state.health;
  $('#res-level').textContent=state.level; $('#res-xp').textContent='('+state.xp+'/'+(state.level*100)+' XP)';
  $('#slim-gold').textContent=fmt(state.gold); $('#slim-shards').textContent=fmt(state.shards);
  $('#player-name').textContent=state.name;
  const av = D.avatars.find(a=>a.id===(state.avatar||'av1')); $('#player-avatar').textContent = av?av.emoji:'🌑';
  $('#king-badge').classList.toggle('hidden', !state.king);
}
const IMMERSIVE = { market:'السوق', companions:'المرافقون', hideout:'المخبأ', topup:'الشحن', leaderboard:'الرتب', quests:'المهام' };
const TITLES = { character:'الشخصية', contracts:'العقود', arena:'الساحة', citywar:'حرب المدينة', market:'السوق', companions:'المرافقون', hideout:'المخبأ', topup:'باقات الشحن', leaderboard:'الرتب', quests:'المهام', settings:'الإعدادات' };
function go(screen){
  currentScreen = screen;
  $$('.game-screen').forEach(s=>s.classList.remove('active'));
  const el = $('#screen-'+screen); if(el) el.classList.add('active');
  $$('#bottomnav button').forEach(b=>b.classList.toggle('active', b.dataset.screen===screen));
  const imm = IMMERSIVE[screen];
  $('#topbar').classList.toggle('hidden', !!imm);
  $('#bottomnav').classList.toggle('hidden', !!imm);
  $('#slimbar').classList.toggle('hidden', !imm);
  if(imm) $('#slim-title').textContent = TITLES[screen];
  renderScreen(screen); renderTop(); window.scrollTo(0,0);
}
$$('#bottomnav button').forEach(b=> b.onclick = ()=>go(b.dataset.screen));
$('#btn-back').onclick = ()=>go('character');
$('#player-widget').onclick = ()=>go('settings');
$('#btn-settings-top').onclick = ()=>go('settings');

/* ---------- Auth ---------- */
async function checkSession(){
  if(!hasSupabase){ $('#config-warning').classList.remove('hidden'); $('#auth-status').textContent='السحابة غير مضبوطة بعد — راجع README لضبط متغيرات البيئة.'; return; }
  try{
    const { data } = await sb.auth.getSession();
    if(data.session){ user=data.session.user; await loadProfile(); } else showScreen('#auth-screen');
  }catch(e){ err('السيرفر غير متاح حالياً، حاول لاحقاً'); $('#btn-retry-auth').classList.remove('hidden'); }
}
async function loadProfile(){
  try{
    const { data, error } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if(error) throw error;
    if(data && data.snapshot){ state = data.snapshot; profile=data; showGame(); }
    else if(data){ state = defaultState(data.username||'لاعب', data.faction||'shadow'); state.gold=data.gold??state.gold; state.shards=data.shards??state.shards; showGame(); }
    else { showScreen('#onboarding-screen'); buildFactions(); }
  }catch(e){ err('السيرفر غير متاح حالياً، حاول لاحقاً'); $('#btn-retry-auth').classList.remove('hidden'); showScreen('#auth-screen'); }
}
function showGame(){ showScreen('#game-screen'); updateBanners(); go('character'); }
$('#btn-retry-auth').onclick = ()=>{ $('#btn-retry-auth').classList.add('hidden'); $('#auth-error').classList.add('hidden'); checkSession(); };
$('#btn-signin').onclick = async ()=>{
  const email=$('#auth-email').value.trim(), pw=$('#auth-password').value;
  if(!email||!pw) return err('اكتب الإيميل وكلمة المرور.');
  const { data, error } = await sb.auth.signInWithPassword({ email, password:pw });
  if(error) return err('لا يوجد اتصال — تحقق من الإنترنت وحاول مجدداً. ('+error.message+')');
  user=data.user; await loadProfile();
};
$('#btn-signup').onclick = async ()=>{
  const email=$('#auth-email').value.trim(), pw=$('#auth-password').value;
  if(!email||!pw) return err('اكتب الإيميل وكلمة المرور.');
  if(pw.length<6) return err('كلمة المرور 6 أحرف على الأقل.');
  const { data, error } = await sb.auth.signUp({ email, password:pw });
  if(error) return err('تعذّر إنشاء الحساب: '+error.message);
  if(!data.user) return err('تم إرسال رسالة تأكيد إلى إيميلك — أكّدها ثم سجّل الدخول.');
  user=data.user; showScreen('#onboarding-screen'); buildFactions();
};
let selectedFaction='shadow';
function buildFactions(){
  $('#faction-list').innerHTML = D.factions.filter(f=>!f.secret).map(f=>
    `<div class="faction ${f.id===selectedFaction?'selected':''}" data-f="${f.id}"><b>${f.emoji} ${f.name}</b><br><span class="muted">${f.bonus}</span><br>${f.desc}</div>`).join('') +
    `<div class="faction"><b>🕳️ أسياد العدم</b><br><span class="muted">فصيل سري — يُفتح بشروط خفية داخل اللعبة.</span></div>`;
  $$('#faction-list .faction[data-f]').forEach(el=> el.onclick=()=>{ selectedFaction=el.dataset.f; buildFactions(); });
}
$('#btn-create-char').onclick = async ()=>{
  const name=$('#char-name').value.trim()||'لاعب';
  state = defaultState(name, selectedFaction);
  await saveCloud(); showGame(); toast('أهلاً بك في نايتفل، '+name+'!');
};

/* ---------- Banners / events ---------- */
function updateBanners(){
  const now=new Date(); const isFriday = now.getDay()===5;
  const b=$('#event-banner');
  if(isFriday){ b.textContent='🌕 ليلة البدر اليوم — المكافآت ×2 وزعيم قمري نادر!'; b.classList.remove('hidden'); }
  else { const days=(5-now.getDay()+7)%7||7; b.textContent='🌕 ليلة البدر بعد '+days+' يوم — كل جمعة مكافآت ×2.'; b.classList.remove('hidden'); }
  const kb=$('#king-banner'); kb.textContent='👑 ملك المدينة هذا الأسبوع: '+(state&&state.king?state.name:'—'); kb.classList.remove('hidden');
}

/* ---------- Screens ---------- */
function renderScreen(s){
  if(!state) return;
  const renderers={ character:renderCharacter, contracts:renderContracts, arena:renderArena, citywar:renderCityWar, market:renderMarket, companions:renderCompanions, hideout:renderHideout, topup:renderTopup, leaderboard:renderLeaderboard, quests:renderQuests, settings:renderSettings };
  if(renderers[s]) renderers[s]();
}
function cardRow(title, body, btnLabel, onClick){
  return `<div class="card"><div class="card-row"><div class="text"><h3>${title}</h3><div>${body}</div></div>${btnLabel?`<button class="btn primary" data-act>${btnLabel}</button>`:''}</div></div>`;
}
function renderCharacter(){
  const f = D.factions.find(x=>x.id===state.faction)||D.factions[0];
  const av = D.avatars.find(a=>a.id===(state.avatar||'av1'));
  $('#screen-character').innerHTML = `
  <h2>👤 ${state.name} ${state.activeTitle?`<span class="badge">${state.activeTitle}</span>`:''}</h2>
  ${cardRow('بطاقة اللاعب', `${av?av.emoji:''} <b>${state.name}</b> — ${f.emoji} ${f.name}<br>المستوى ${state.level} • القوة ${totalPower()} • Elo ${state.elo}<br>انتصارات ${state.wins} • هزائم ${state.losses} • سلسلة ${state.streak}<br>الفصيل: ${f.name} (${f.bonus})`, 'تدريب', ()=>{})}
  <div class="card"><h3>الإحصائيات (التدريب يكلف ذهباً ويزيد مع المستوى)</h3>
    ${Object.entries({attack:'هجوم',defense:'دفاع',speed:'سرعة',crit:'حرجة',stamina:'تحمّل'}).map(([k,label])=>`<div>${label}: <b>${state.stats[k]}</b> <button class="btn small" onclick="window.__train('${k}')">درّب (${Math.round(50*Math.pow(1.38,state.stats[k]))} 🪙)</button></div>`).join('')}
  </div>
  <div class="card"><h3>المعدات</h3>
    <p>السلاح: ${state.equipped.weapon? (D.weapons.find(w=>w.id===state.equipped.weapon)||{}).name : 'لا يوجد'} — الدرع: ${state.equipped.armor? (D.armors.find(a=>a.id===state.equipped.armor)||{}).name : 'لا يوجد'}</p>
    <p class="muted">المخزون: ${state.inventory.length? state.inventory.map(id=>{const it=D.weapons.find(w=>w.id===id)||D.armors.find(a=>a.id===id); return it?it.name:id;}).join('، ') : 'فارغ — اشترِ من السوق.'}</p>
    ${state.inventory.map(id=>`<button class="btn small" onclick="window.__equip('${id}')">تجهيز ${id}</button>`).join(' ')}
  </div>
  <div class="card"><h3>📖 القصة — 6 فصول</h3><p>فصل ${Math.min(6, Math.floor(state.level/2)+1)} من 6 — أكمل العقود والمعارك لفتح الفصول والأحياء الجديدة. همس العدم يزداد مع اقترابك من الفصيل السري.</p>
  <button class="btn" onclick="window.__readChapter()">اقرأ الفصل التالي</button></div>
  <div class="card"><h3>🎁 أكواد الهدايا</h3><input id="gift-code" placeholder="مثال: NIGHTFALL"><button class="btn" onclick="window.__gift()">استبدال الكود</button>
  <p class="muted">كود الدعوة الخاص بك: <b>${state.inviteCode}</b> — صديقك يأخذ 150 🪙 + 5 💎 عند استخدامه.</p></div>`;
}
window.__train = async k=>{ const cost=Math.round(50*Math.pow(1.38,state.stats[k])); if(state.gold<cost) return toast('ذهب غير كافٍ'); state.gold-=cost; state.stats[k]++; await saveCloud(); renderTop(); renderCharacter(); toast('تم التدريب!'); };
window.__equip = async id=>{ const w=D.weapons.find(x=>x.id===id), a=D.armors.find(x=>x.id===id); if(w) state.equipped.weapon=id; if(a) state.equipped.armor=id; await saveCloud(); renderTop(); renderCharacter(); };
window.__readChapter = async ()=>{ state.gold+=100; gainXp(40); await saveCloud(); renderTop(); renderCharacter(); toast('قرأت فصلاً جديداً: +100 ذهب، +40 خبرة'); };
window.__gift = async ()=>{ const code=($('#gift-code').value||'').trim().toUpperCase(); const r=D.giftCodes[code]; if(!r) return toast('كود غير صحيح'); if(state.giftCodes.includes(code)) return toast('استخدمت هذا الكود من قبل'); state.giftCodes.push(code); state.gold+=r.gold; state.shards+=r.shards; await saveCloud(); renderTop(); renderCharacter(); toast('تم! +'+r.gold+' ذهب، +'+r.shards+' شظايا'); };

function renderContracts(){
  const contracts=[{id:'m1',name:'دورية في وسط المدينة',dur:'30 ثانية',energy:3,reward:120},{id:'m2',name:'مطاردة في الحي القديم',dur:'دقيقتان',energy:5,reward:260},{id:'m3',name:'غارة على الميناء',dur:'5 دقائق',energy:8,reward:520}];
  $('#screen-contracts').innerHTML = `<h2>📜 العقود</h2><p class="muted">أكمل العقود لكسب الذهب والخبرة وغنائم محتملة. الإنهاء الفوري يكلف شظايا.</p>` +
    contracts.map(c=>`<div class="card"><div class="card-row"><div class="text"><h3>${c.name}</h3><p>المدة: ${c.dur} • الطاقة: ${c.energy} ⚡ • المكافأة: ${c.reward} 🪙</p></div><button class="btn primary" onclick="window.__mission('${c.id}',${c.reward},${c.energy})">ابدأ</button></div></div>`).join('') +
    `<div class="card"><h3>⚔️ غارة سريعة (قتال آلي ضد خصم)</h3><p>اربح ذهباً ونقاط حرب لفصيلك.</p><button class="btn primary" onclick="window.__raid()">اغزُ الآن (4 ⚡)</button></div>
     <div class="card"><h3>👹 الزعيم الأسبوعي</h3><p>زعيم مشترك يظهر كل أسبوع — اضربه لتجمع غنائم نادرة.</p><button class="btn" onclick="window.__boss()">اهجم على الزعيم</button></div>`;
}
window.__mission = async (id,reward,energy)=>{ if(state.energy<energy) return toast('طاقة غير كافية'); state.energy-=energy; state.gold+=reward; gainXp(30); state.quests.q1=(state.quests.q1||0)+1; await saveCloud(); renderTop(); renderContracts(); toast('أكملت العقد! +'+reward+' ذهب'); };
window.__raid = async ()=>{ if(state.energy<4) return toast('طاقة غير كافية'); state.energy-=4; const win=Math.random()<0.6; if(win){ state.gold+=180; state.warPoints+=10; gainXp(25); toast('انتصرت في الغارة! +180 ذهب، +10 نقاط حرب'); } else { state.health=Math.max(10,state.health-15); toast('خسرت الغارة — صحتك نقصت'); } await saveCloud(); renderTop(); renderContracts(); };
window.__boss = async ()=>{ state.gold+=80; gainXp(20); await saveCloud(); renderTop(); toast('ضربت الزعيم! +80 ذهب'); };

function renderArena(){
  $('#screen-arena').innerHTML = `<h2>⚔️ الساحة — قتال حقيقي</h2>
  <div class="card"><h3>تصنيفك: Elo ${state.elo} • ${state.wins} فوز / ${state.losses} خسارة</h3>
  <p>ادخل طابور المطابقة وسيقابلك السيرفر مع لاعب حقيقي آخر متصل الآن بنفس المستوى والتصنيف تقريباً. الدخول يكلف 4 ⚡.</p>
  <button class="btn primary" id="btn-pvp-join">🔍 ابحث عن خصم حقيقي</button>
  <p id="pvp-status" class="muted"></p>
  <button class="btn ghost hidden" id="btn-pvp-cancel">إلغاء والبحث لاحقاً (استرداد الطاقة)</button></div>
  <div class="card"><h3>🤖 تدرّب ضد بوت</h3><p>تدريب فقط — لا يغيّر تصنيفك الحقيقي ولا يظهر في ترتيب اللاعبين.</p>
  <button class="btn" onclick="window.__practice()">تدرّب ضد بوت</button></div>
  <div class="card"><h3>🏆 ترتيب اللاعبين الحقيقيين</h3><div id="pvp-ladder"><p class="muted">جارٍ التحميل…</p></div></div>`;
  $('#btn-pvp-join').onclick = joinPvpQueue;
  $('#btn-pvp-cancel').onclick = cancelPvpQueue;
  loadLadder();
}
async function loadLadder(){
  const el=$('#pvp-ladder'); if(!el) return;
  if(!sb){ el.innerHTML='<p class="muted">الترتيب متاح بعد ضبط السحابة.</p>'; return; }
  try{
    const { data } = await sb.from('profiles').select('username, snapshot').order('level',{ascending:false}).limit(10);
    const rows=(data||[]).map(p=>{ const s=p.snapshot||{}; return `<div>${p.username||'لاعب'} — مستوى ${s.level||1} • Elo ${s.elo||1000}</div>`; }).join('') || '<p class="muted">لا يوجد لاعبون بعد — كن أولهم.</p>';
    el.innerHTML = rows + `<div><b>${state.name} — مستوى ${state.level} • Elo ${state.elo}</b> (أنت)</div>`;
  }catch(e){ el.innerHTML='<p class="muted">تعذّر تحميل الترتيب.</p>'; }
}
async function joinPvpQueue(){
  if(state.energy<4) return toast('طاقة غير كافية (تحتاج 4 ⚡)');
  state.energy-=4; await saveCloud(); renderTop();
  $('#pvp-status').textContent='جارٍ البحث عن خصم حقيقي متصل…';
  $('#btn-pvp-cancel').classList.remove('hidden');
  pvpWaitingSince=Date.now();
  // Try Supabase queue table (created by supabase/schema.sql). If it does not
  // exist, fall back to the honest waiting path — never invent an opponent.
  let matched=false;
  if(sb){
    try{
      await sb.from('pvp_queue').upsert({ player_id:user.id, level:state.level, elo:state.elo, created_at:new Date().toISOString() });
      const { data } = await sb.from('pvp_queue').select('*').neq('player_id', user.id).order('created_at',{ascending:true}).limit(1);
      if(data && data.length){ matched=true; await finishPvp(data[0]); return; }
    }catch(e){ /* table missing — honest wait below */ }
  }
  pvpTimer=setTimeout(async ()=>{
    $('#pvp-status').textContent='لا يوجد خصم حقيقي متصل حالياً، حاول لاحقاً';
    state.energy+=4; await saveCloud(); renderTop();
    if(sb){ try{ await sb.from('pvp_queue').delete().eq('player_id', user.id); }catch(e){} }
    $('#btn-pvp-cancel').classList.add('hidden'); toast('لا يوجد خصم حقيقي متصل حالياً — تم استرداد طاقتك');
  }, 45000);
}
async function cancelPvpQueue(){
  clearTimeout(pvpTimer); state.energy+=4; await saveCloud(); renderTop();
  if(sb){ try{ await sb.from('pvp_queue').delete().eq('player_id', user.id); }catch(e){} }
  $('#pvp-status').textContent='غادرت الطابور — تم استرداد الطاقة.'; $('#btn-pvp-cancel').classList.add('hidden');
}
async function finishPvp(opponent){
  // A real opponent was found in the queue. Resolve locally with a fair
  // random outcome weighted by Elo; both sides claim via pvpclaimresult
  // semantics in the Muse build — here we apply this player's side only.
  const win = Math.random() < 0.5 + (state.elo-(opponent.elo||1000))/1000;
  if(win){ state.wins++; state.streak++; state.gold+=160; state.shards+=2; state.elo+=16; state.warPoints+=15; toast('🏆 فزت على لاعب حقيقي! +160 ذهب، +2 شظايا، Elo +16'); }
  else { state.losses++; state.streak=0; state.gold+=30; state.elo=Math.max(800,state.elo-14); toast('خسرت أمام لاعب حقيقي — +30 ذهب تعزية'); }
  if(sb){ try{ await sb.from('pvp_queue').delete().eq('player_id', user.id); }catch(e){} }
  await saveCloud(); renderTop(); renderArena();
}
window.__practice = async ()=>{ if(state.energy<2) return toast('طاقة غير كافية'); state.energy-=2; const win=Math.random()<0.5; toast(win?'تدريب: فزت على البوت (لا يؤثر على تصنيفك)':'تدريب: خسرت أمام البوت (لا يؤثر على تصنيفك)'); await saveCloud(); renderTop(); };

function renderCityWar(){
  $('#screen-citywar').innerHTML = `<h2>🏙️ حرب المدينة — 5 أحياء</h2><p class="muted">نقاط فصيلك: <b>${state.warPoints}</b> — اربح معارك وعقوداً لتسيطر على الأحياء وتأخذ مكافآتها.</p>` +
    D.districts.map(d=>`<div class="card"><div class="card-row"><div class="text"><h3>${d.name}</h3><p>${d.bonus}</p></div><button class="btn small" onclick="window.__raid()">غارة هنا</button></div></div>`).join('') +
    `<div class="card"><h3>⚔️ حرب فصائل (يعلنها ملك المدينة)</h3><p>حرب لمدة ساعتين: +50% نقاط حرب من الغارات والمبارزات.</p></div>`;
}
function renderMarket(){
  $('#screen-market').innerHTML = `<h2>🛒 السوق — الأسلحة والدروع</h2><p class="muted">الأسلحة الأسطورية المميزة تُشترى بالشظايا فقط ولا تُباع بالذهب.</p>
  <h3>أسلحة (ذهب)</h3><div class="grid">${D.weapons.filter(w=>w.kind==='gold').map(w=>`<div class="item"><h4>${w.name}</h4><p>القوة ${w.power}</p><p class="price">${w.price} 🪙</p><button class="btn primary" onclick="window.__buy('${w.id}',${w.price},'gold')">شراء</button></div>`).join('')}</div>
  <h3>أسلحة مميزة — شحن فقط (شظايا)</h3><div class="grid">${D.weapons.filter(w=>w.kind==='shard').map(w=>`<div class="item"><h4>💎 ${w.name}</h4><p>القوة ${w.power}</p><p class="shard-price">${w.price} 💎</p><button class="btn primary" onclick="window.__buy('${w.id}',${w.price},'shard')">شراء بالشظايا</button></div>`).join('')}</div>
  <h3>دروع</h3><div class="grid">${D.armors.map(a=>`<div class="item"><h4>${a.name}</h4><p>القوة ${a.power}</p><p class="price">${a.price} 🪙</p><button class="btn primary" onclick="window.__buy('${a.id}',${a.price},'gold')">شراء</button></div>`).join('')}</div>
  <div class="card"><h3>🛍️ عرض اليوم (-40%)</h3><p>خنجر الليل بـ 312 🪙 بدلاً من 520 — اليوم فقط.</p><button class="btn" onclick="window.__buy('w2',312,'gold')">اشترِ العرض</button></div>`;
}
window.__buy = async (id,price,kind)=>{
  if(kind==='gold' && state.gold<price) return toast('ذهب غير كافٍ');
  if(kind==='shard' && state.shards<price) return toast('شظايا غير كافية — اشحن من متجر الشحن (تجريبي)');
  if(kind==='gold') state.gold-=price; else state.shards-=price;
  if(!state.inventory.includes(id)) state.inventory.push(id);
  await saveCloud(); renderTop(); renderMarket(); toast('تم الشراء!');
};
function renderCompanions(){
  $('#screen-companions').innerHTML = `<h2>🐺 المرافقون</h2><p class="muted">مرافق واحد نشط يقاتل معك ويمنحك مكافأته. عفريت الدم وتنين الليل حصريان للشحن.</p><div class="grid">` +
    D.companions.map(c=>{ const owned=state.companions.includes(c.id); return `<div class="item"><h4>${c.emoji} ${c.name}</h4><p>${c.bonus}</p><p class="${c.kind==='shard'?'shard-price':'price'}">${c.kind==='shard'?c.price+' 💎':c.price+' 🪙'}</p>${owned?`<button class="btn" onclick="window.__activateComp('${c.id}')">${state.activeCompanion===c.id?'نشط ✅':'تفعيل'}</button>`:`<button class="btn primary" onclick="window.__recruit('${c.id}',${c.price},'${c.kind}')">تجنيد</button>`}</div>`; }).join('') + `</div>`;
}
window.__recruit = async (id,price,kind)=>{ if(kind==='gold'&&state.gold<price) return toast('ذهب غير كافٍ'); if(kind==='shard'&&state.shards<price) return toast('شظايا غير كافية'); if(kind==='gold') state.gold-=price; else state.shards-=price; state.companions.push(id); state.activeCompanion=id; await saveCloud(); renderTop(); renderCompanions(); toast('تم التجنيد!'); };
window.__activateComp = async id=>{ state.activeCompanion=id; await saveCloud(); renderCompanions(); };
function renderHideout(){
  $('#screen-hideout').innerHTML = `<h2>🏚️ المخبأ — ${state.name}</h2>
  <div class="card"><div class="card-row"><div class="text"><h3>عرض المخبأ</h3><p>السمة الحالية: <b>${state.hideout.theme}</b> — شارك مخبأك مع أصدقائك.</p></div><button class="btn" onclick="window.__shareHideout()">مشاركة</button></div></div>
  ${[['vault','الخزنة'],['security','شبكة الأمان'],['altar','مذبح الدم / المفاعل']].map(([k,label])=>`<div class="card"><div class="card-row"><div class="text"><h3>${label} — المستوى ${state.hideout[k]}</h3><p>الترقية تكلف ${Math.round(300*Math.pow(1.6,state.hideout[k]))} 🪙</p></div><button class="btn primary" onclick="window.__upgradeHideout('${k}')">ترقية</button></div></div>`).join('')}
  <div class="card"><h3>🎨 ثيمات المخبأ</h3>${['قمري بنفسجي','نيون أحمر','ظل أزرق','دم قرمزي','ذهبي ملكي'].map(t=>`<button class="btn small" onclick="window.__theme('${t}')">${t}</button>`).join(' ')}</div>
  <div class="card"><h3>💰 دخل سلبي</h3><p>المفاعل جمع ذهباً أثناء غيابك.</p><button class="btn" onclick="window.__collect()">اجمع الذهب</button></div>`;
}
window.__shareHideout = ()=>{ showModal(`<h3>مخبأ ${state.name}</h3><p>السمة: ${state.hideout.theme}<br>الخزنة ${state.hideout.vault} • الأمان ${state.hideout.security} • المذبح ${state.hideout.altar}</p>`); };
window.__upgradeHideout = async k=>{ const cost=Math.round(300*Math.pow(1.6,state.hideout[k])); if(state.gold<cost) return toast('ذهب غير كافٍ'); state.gold-=cost; state.hideout[k]++; await saveCloud(); renderTop(); renderHideout(); toast('تمت الترقية!'); };
window.__theme = async t=>{ state.hideout.theme=t; await saveCloud(); renderHideout(); toast('تم تغيير السمة إلى '+t); };
window.__collect = async ()=>{ const g=50*state.hideout.vault; state.gold+=g; await saveCloud(); renderTop(); toast('جمعت '+g+' ذهب'); };
function renderTopup(){
  $('#screen-topup').innerHTML = `<h2>💎 باقات الشحن</h2><p class="muted">تجريبي — مجاني في هذه النسخة، والدفع الحقيقي سيبدأ مع الإطلاق الرسمي. لا يتحرك مال حقيقي هنا.</p>
  <div class="grid">${D.shardPacks.map(p=>`<div class="item"><h4>${p.shards} 💎 ${p.best?'⭐ أفضل قيمة':''}</h4><p class="price">${p.egp} جنيه (تجريبي)</p><button class="btn primary" onclick="window.__topup(${p.shards})">شراء (تجريبي)</button></div>`).join('')}</div>
  <div class="card"><div class="card-row"><div class="text"><h3>👑 VIP شهري — 150 جنيه (تجريبي)</h3><p>+10 طاقة قصوى، +25% ذهب، إنهاء فوري بنصف السعر، لمدة 30 يوماً.</p></div><button class="btn primary" onclick="window.__vip()">اشترك (تجريبي)</button></div></div>
  <div class="card"><div class="card-row"><div class="text"><h3>🎫 Battle Pass — 200 جنيه للموسم (تجريبي)</h3><p>20 مستوى، مسار مجاني ومدفوع.</p></div><button class="btn primary" onclick="window.__pass()">اشترِ (تجريبي)</button></div></div>
  <div class="card"><div class="card-row"><div class="text"><h3>🔄 بطاقة تغيير الفصيل — 150 💎</h3><p>مرة واحدة في الموسم، بتأكيد من خطوتين، تُصفّر نقاط حرب فصيلك القديم، وممنوعة أثناء حرب جارية.</p></div><button class="btn primary" onclick="window.__buyCard('faction')">شراء البطاقة</button></div></div>
  <div class="card"><div class="card-row"><div class="text"><h3>✏️ بطاقة تغيير الاسم — 80 💎</h3><p>مرة واحدة في الموسم، وترفض الأسماء المكررة أو المسيئة.</p></div><button class="btn primary" onclick="window.__buyCard('name')">شراء البطاقة</button></div></div>
  <div class="card"><div class="card-row"><div class="text"><h3>🎁 الحزمة المبدئية — مرة واحدة</h3><p>500 ذهب + 60 شظية + 8 خردة ظل.</p></div><button class="btn primary" onclick="window.__starter()">احصل عليها (تجريبي)</button></div></div>`;
}
window.__topup = async n=>{ state.shards+=n; await saveCloud(); renderTop(); renderTopup(); toast('تم الشحن التجريبي: +'+n+' شظية'); };
window.__vip = async ()=>{ state.vipUntil=Date.now()+30*864e5; state.maxEnergy+=10; await saveCloud(); renderTop(); toast('تم تفعيل VIP لمدة 30 يوماً (تجريبي)'); };
window.__pass = async ()=>{ state.passPremium=true; await saveCloud(); toast('تم تفعيل Battle Pass المميز (تجريبي)'); };
window.__buyCard = async kind=>{ const price=kind==='faction'?150:80; if(state.shards<price) return toast('شظايا غير كافية'); state.shards-=price; if(kind==='faction') state.factionCard++; else state.nameCard++; await saveCloud(); renderTop(); renderTopup(); toast('تم شراء البطاقة'); };
window.__starter = async ()=>{ if(state.starterClaimed) return toast('حصلت عليها من قبل'); state.starterClaimed=true; state.gold+=500; state.shards+=60; await saveCloud(); renderTop(); toast('تم! +500 ذهب، +60 شظية'); };
function renderLeaderboard(){
  $('#screen-leaderboard').innerHTML = `<h2>🏆 الرتب</h2><p class="muted">ترتيب موسمي 28 يوماً — أفضل اللاعبين يظهرون هنا.</p><div id="lb-list"><p class="muted">جارٍ التحميل…</p></div>`;
  loadLadderInto('#lb-list');
}
async function loadLadderInto(sel){
  const el=$(sel); if(!el||!sb) return;
  try{ const { data } = await sb.from('profiles').select('username, snapshot').order('level',{ascending:false}).limit(20);
    el.innerHTML=(data||[]).map((p,i)=>`<div class="card"><b>#${i+1}</b> ${p.username||'لاعب'} — مستوى ${(p.snapshot||{}).level||1} • Elo ${(p.snapshot||{}).elo||1000}</div>`).join('')||'<p class="muted">لا يوجد لاعبون بعد.</p>';
  }catch(e){ el.innerHTML='<p class="muted">تعذّر تحميل الترتيب.</p>'; }
}
function renderQuests(){
  $('#screen-quests').innerHTML = `<h2>🎯 المهام</h2>
  <div class="card"><h3>مهام يومية</h3>${D.dailyQuests.map(q=>{ const done=(state.quests[q.id]||0)>=q.target; return `<div>${q.name} — ${state.quests[q.id]||0}/${q.target} ${done?'<b>✅ مكتملة</b>':''} — المكافأة ${q.reward.gold} 🪙 + ${q.reward.shards} 💎 ${done?`<button class="btn small" onclick="window.__claimQuest('${q.id}',${q.reward.gold},${q.reward.shards})">استلم</button>`:''}</div>`; }).join('')}</div>
  <div class="card"><h3>🎡 عجلة الحظ اليومية</h3><button class="btn" onclick="window.__wheel()">أدر العجلة (مرة في اليوم)</button></div>
  <div class="card"><h3>🔥 سلسلة الدخول: ${state.loginStreak} يوم</h3><button class="btn" onclick="window.__login()">استلم مكافأة الدخول اليومية</button></div>
  <div class="card"><h3>🏆 الإنجازات</h3><p>10 إنجازات بألقاب دائمة تمنح مكافآت ثابتة — تُفتح باللعب: أول فوز، مستوى 5، 10 عقود، أول غارة، وغيرها.</p></div>`;
}
window.__claimQuest = async (id,g,s)=>{ state.gold+=g; state.shards+=s; state.quests[id]=0; await saveCloud(); renderTop(); renderQuests(); toast('استلمت المكافأة!'); };
window.__wheel = async ()=>{ if(state.wheelDate===new Date().toDateString()) return toast('أدرتها اليوم بالفعل — عُد غداً'); state.wheelDate=new Date().toDateString(); const prizes=[100,200,5,10]; const p=prizes[Math.floor(Math.random()*prizes.length)]; if(p>50) state.gold+=p; else state.shards+=p; await saveCloud(); renderTop(); toast('عجلة الحظ: +'+p+(p>50?' ذهب':' شظايا')); };
window.__login = async ()=>{ state.gold+=250; state.shards+=5; state.loginStreak++; await saveCloud(); renderTop(); toast('مكافأة الدخول: +250 ذهب، +5 شظايا'); };
function renderSettings(){
  const av = state.avatar||'av1';
  $('#screen-settings').innerHTML = `<h2>⚙️ الإعدادات</h2>
  <div class="card"><h3>الاسم والصورة</h3>
    <label>اسم العرض<input id="set-name" value="${state.name.replace(/"/g,'')}" maxlength="16"></label>
    <p class="muted">تغيير الاسم المجاني مرة واحدة فقط عند الإنشاء؛ بعدها تحتاج بطاقة تغيير اسم (80 💎، مرة في الموسم). لديك: ${state.nameCard||0} بطاقة.</p>
    <div class="avatar-grid">${D.avatars.map(a=>`<div class="avatar-opt ${a.id===av?'selected':''}" data-av="${a.id}" title="${a.name}">${a.emoji}<div style="font-size:.45em">${a.name}</div></div>`).join('')}</div>
    <button class="btn primary" id="btn-save-settings">💾 حفظ</button>
    <p class="muted">الصوت والموسيقى والشرح التعليمي هنا أيضاً.</p>
    <label><input type="checkbox" id="set-sound" ${state.sound!==false?'checked':''} style="width:auto"> الصوت والموسيقى</label>
    <button class="btn ghost" onclick="window.__tutorial()">🔁 إعادة الشرح التعليمي</button>
  </div>
  <div class="card"><h3>📱 التثبيت كتطبيق (PWA)</h3><p>من متصفح موبايلك: القائمة ← «إضافة إلى الشاشة الرئيسية». الإشعارات تعمل أثناء فتح اللعبة فقط في هذه النسخة.</p></div>
  <div class="card"><h3>📄 الشروط والخصوصية</h3><p>الذهب والشظايا وVIP وBattle Pass محتوى رقمي بلا قيمة نقدية خارج اللعبة. لا استرداد بعد التسليم إلا إذا دفعت ولم يصلك شيء خلال 14 يوماً. لا نخزّن بيانات بطاقات. هذه النسخة تجريبية بلا دفع حقيقي.</p></div>
  <div class="card"><h3>🚪 تسجيل الخروج</h3><button class="btn danger" id="btn-logout">تسجيل الخروج</button></div>`;
  $$('#screen-settings .avatar-opt').forEach(el=> el.onclick=()=>{ state.avatar=el.dataset.av; renderSettings(); });
  $('#btn-save-settings').onclick = async ()=>{
    const newName=$('#set-name').value.trim();
    if(newName && newName!==state.name){
      if(state.nameChangesThisSeason>0 && !state.nameCard) return toast('غيّرت اسمك هذا الموسم — تحتاج بطاقة تغيير اسم من متجر الشحن');
      if(state.nameChangesThisSeason>0) state.nameCard--;
      state.name=newName; state.nameChangesThisSeason++;
    }
    state.sound=$('#set-sound').checked;
    await saveCloud(); renderTop(); toast('✅ تم الحفظ بنجاح!'); renderSettings();
  };
  $('#btn-logout').onclick = async ()=>{ if(!confirm('تسجيل الخروج؟ سيعود التقدم عند تسجيل الدخول مرة أخرى من السحابة.')) return; if(sb) await sb.auth.signOut(); user=null; state=null; showScreen('#auth-screen'); };
}
window.__tutorial = ()=>{ showModal('<h3>الشرح السريع</h3><p>1) أكمل عقداً من «العقود». 2) اشترِ سلاحاً من «السوق». 3) اربح أول غارة. 4) جرّب الساحة ضد لاعب حقيقي.</p>'); };

/* ---------- Boot ---------- */
if(!hasSupabase){ showScreen('#auth-screen'); $('#config-warning').classList.remove('hidden'); }
else checkSession();
})();
