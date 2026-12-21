// Japan-app mock. De gegevens komen uit de privérepo (design/mockup/data.json) en staan in window.DATA.
const {TRIP,RATE,C,X,JR,TAXFREE,SCHOEN,KLEDING,MIJN,HOTEL,PLAN_REAL,PLAN_TRIP,LOG,W,K,ZIN,SPIEK,PREP,TERUG,MOMENT} = window.DATA;
const [_y,_m,_d] = TRIP.start.split('-').map(Number);
const D = window.DATA.D.map(d=>({...d,date:new Date(_y,_m-1,_d+d.n-1)}));
const day = n => D[n-1];
const inJR = n => n>=JR[0] && n<=JR[1];
// ======================= hulpjes =======================
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt = n => n.toLocaleString('nl-NL');
const Y = n => '¥' + fmt(n);
const E = n => '€' + fmt(Math.round(n/RATE));
const WD = ['zo','ma','di','wo','do','vr','za'];
function closed(dicht,date){ return dicht.some(code=>{ const p=code.split(' '); if(p.length===1) return WD[date.getDay()]===p[0]; return WD[date.getDay()]===p[1] && Math.ceil(date.getDate()/7)===parseInt(p[0]); }); }
const JA = (s,cls='') => `<span lang="ja" class="ja ${cls}">${s}</span>`;
const I = {
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chev:'<svg class="chev" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l6 6-6 6"/></svg>',
  back:'<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L2 10l8 8"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  show:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9.5 8h5M9.5 12h5"/></svg>',
  taxi:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><path d="M10 3h4"/></svg>',
  sos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  speak:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  tabNu:'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="13" cy="13" r="9.5"/><circle class="dot" cx="13" cy="13" r="4" fill="currentColor" stroke="none"/></svg>',
  tabReis:'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 4v18"/><circle cx="7" cy="6" r="2.6" fill="currentColor"/><circle cx="7" cy="13" r="2.6" fill="currentColor"/><circle cx="7" cy="20" r="2.6" fill="currentColor"/><path d="M13 6h8M13 13h8M13 20h6"/></svg>',
  tabWens:'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M13 3.5l2.9 6 6.5.8-4.8 4.5 1.2 6.5L13 18.1l-5.8 3.2 1.2-6.5-4.8-4.5 6.5-.8z"/></svg>',
  tabNaslag:'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5.5c3-1.3 6-1.3 9 .5v15c-3-1.8-6-1.8-9-.5z"/><path d="M22 5.5c-3-1.3-6-1.3-9 .5v15c3-1.8 6-1.8 9-.5z"/></svg>',
};
const badge = (n,cls='') => { const d=day(n), c=C[d.c]; return `<span class="st ${cls}" style="--c:${c.color}"><i>${c.code}</i><b>${String(n).padStart(2,'0')}</b></span>`; };
const cdot = c => `<span class="cdot" style="--c:${C[c].color}"><i></i>${C[c].n}</span>`;
const stars = r => r ? `<span class="stars">${'★'.repeat(r)}${'☆'.repeat(5-r)}</span>` : '';
const sec = (t,a,go) => `<div class="sec"><h3>${t}</h3>${a?(go?`<a data-go="${go}">${a}</a>`:`<span class="cnt">${a}</span>`):''}</div>`;
const LK = {eten:'食',gekocht:'買',bezocht:'行'};

// ======================= toestand =======================
const PRESETS = {
  'nu':{}, 'avond':{moment:'avond'}, 'reisdag':{moment:'reis'}, 'terug':{moment:'terug'}, 'na':{moment:'na'}, 'vertrek':{moment:'pre'},
  'nu-donker':{moment:'avond',theme:'dark'},
  'reis':{tab:'reis'}, 'dag4':{moment:'reis',tab:'reis',stack:[{v:'dag',id:4}]}, 'dag7':{tab:'reis',stack:[{v:'dag',id:7}]}, 'dag10':{tab:'reis',stack:[{v:'dag',id:10}]}, 'dag12':{tab:'reis',stack:[{v:'dag',id:12}]}, 'dag2':{tab:'reis',stack:[{v:'dag',id:2}]},
  'stad':{tab:'reis',stack:[{v:'stad',id:'OS'}]},
  'wensen':{tab:'wensen'}, 'wens':{tab:'wensen',stack:[{v:'wens',id:'koksmes'}]}, 'wens-hi':{tab:'wensen',stack:[{v:'wens',id:'rijstlepel'}]},
  'naslag':{tab:'naslag'}, 'kaartje':{tab:'naslag',stack:[{v:'kaartje',id:'santoku'}]}, 'taxi':{stack:[{v:'taxi',id:'OS'}]}, 'kwijt':{tab:'naslag',stack:[{v:'kaartje',id:'kwijt'}]},
  'plek':{tab:'wensen',stack:[{v:'wens',id:'koksmes'},{v:'plek',w:'koksmes',i:0}]},
  'yen':{sheet:'yen',yin:'14300'}, 'kanji':{sheet:'yen',kanji:true,kin:'3万2千'}, 'maten':{sheet:'yen',tool:'maten'}, 'uitgaven':{tab:'reis',rv:'uitgaven'}, 'logboek':{tab:'reis',rv:'logboek'},
  'zinnen':{tab:'naslag',stack:[{v:'zinnen'}]}, 'praktisch':{tab:'naslag',stack:[{v:'praktisch'}]}, 'sync':{tab:'naslag',stack:[{v:'sync'}]},
};
function mkState(p={}){
  const S = Object.assign({moment:'mid',theme:'light',offline:true,tab:'nu',stack:[],sheet:null,rv:'route',wf:'alle',lf:'alle',yin:'',dir:'y',tool:'yen',kanji:false,kin:'',toast:null,keep:new Set(),prep:JSON.parse(JSON.stringify(PREP)),terug:JSON.parse(JSON.stringify(TERUG))},p);
  S.plans = buildPlans(S.moment);
  return S;
}
function buildPlans(moment){
  const P = JSON.parse(JSON.stringify(PLAN_TRIP)), m = MOMENT[moment];
  const nowT = m.now || '99:99';
  for (const n in P) P[n].forEach(it=>{ if(it.s!==' ') return; if (+n < m.d || (+n===m.d && it.t && it.t < nowT)) it.s='x'; });
  return P;
}
const M = S => MOMENT[S.moment];
const today = S => M(S).d;
const trip = S => S.moment!=='pre';
function plan(S,n){ return !trip(S) ? (PLAN_REAL[n]||[]) : (S.plans[n]||[]); }
function logs(S){ return trip(S) ? LOG.filter(l=>l.d<today(S) || (l.d===today(S))) : []; }
function wstatus(S,id){ return trip(S) && id==='koksmes' && today(S)>=3 ? 'gedaan' : W[id].st; }
const stag = st => st==='gedaan' ? `<span class="tag done">✓ gedaan</span>` : st==='idee' ? `<span class="tag">idee</span>` : st==='ingepland' ? `<span class="tag">ingepland</span>` : '';

// ======================= stukjes =======================
function planRow(S,n,it,i){
  const cards = it.w ? Object.entries(K).filter(([,k])=>k.wens===it.w).map(([id,k])=>`<button class="showchip" data-go="kaartje:${id}">${I.show.replace('<svg','<svg width="14" height="14"')} ${esc(k.t)}</button>`).join('') : '';
  const chips = [it.b?`<span class="tag code">boeking ${it.b}</span>`:'', it.cash?`<span class="tag warn">alleen contant</span>`:'', (it.s!=='x'&&cards)?cards:''].filter(Boolean).join('');
  const extra = `${it.w?`<a class="wlink" data-go="wens:${it.w}">wens:<b>${W[it.w].t}</b></a>`:''}${chips?`<div class="pchips">${chips}</div>`:''}`;
  if (it.s==='!') return `<div class="prow group"><span class="lock">${I.lock}</span><span class="ptime">${it.t||''}</span><div class="ptext"><div class="glab">Groep · vast</div><span>${esc(it.x)}</span>${extra}</div></div>`;
  if (it.s==='?') return `<div class="prow prop"><span class="pmark">?</span><span class="ptime">${it.t||''}</span><div class="ptext"><div class="glab">Voorstel</div><span>${esc(it.x)}</span>${extra}</div></div>`;
  return `<div class="prow tickable ${it.s==='x'?'done':''}" data-go="tick:${n}:${i}"><span class="cb ${it.s==='x'?'on':''}">${it.s==='x'?I.check:''}</span><span class="ptime">${it.t||''}</span><div class="ptext"><span>${esc(it.x)}</span>${extra}</div></div>`;
}
function planCard(S,n){
  const p = plan(S,n);
  if (!p.length) return `<div class="card"><div class="row"><div class="grow muted small">Nog niets gepland.</div></div></div>`;
  return `<div class="card">${p.map((it,i)=>planRow(S,n,it,i)).join('')}</div>`;
}
const logRows = list => list.map(l=>`<div class="lrow"><span class="lk">${JA(LK[l.k])}</span><div class="grow" style="flex:1;min-width:0"><div class="t" style="font-weight:600">${esc(l.x)}</div><div class="s">${l.t} · ${esc(l.p)} ${stars(l.r)}</div></div>${l.y?`<div class="amt">${Y(l.y)}<small>${E(l.y)}${l.pay?' · '+l.pay:''}${l.tf?' · tax-free':''}</small></div>`:''}</div>`).join('');
function syncLine(S){
  if (!trip(S)) return `<div class="sync" data-go="sync"><span class="led"></span>Bijgewerkt om 9:38</div>`;
  return S.offline ? `<div class="sync off" data-go="sync"><span class="led"></span>Offline · 1 afvinking wacht</div>` : `<div class="sync" data-go="sync"><span class="led"></span>Bijgewerkt om ${M(S).t}</div>`;
}
function header(S,d){
  const c=C[d.c], m=M(S);
  const t = S.moment==='reis' && X[d.n] && X[d.n].transfer;
  return `<div class="top"><div class="eyebrow">Dag ${d.n} van 16 · ${d.dt} · thuis ${m.home}</div>
  <div class="h1">${t?`${t.van} <span style="color:var(--ink3)">→</span> ${t.naar}`:c.n+JA(c.ja,'bigja')}</div></div><div class="cityline" style="--c:${c.color}"></div>${syncLine(S)}`;
}
function quick(S,n){
  const cards = Object.values(K).filter(k=>k.wens && plan(S,n).some(it=>it.w===k.wens && it.s!=='x')).length;
  const city = day(n).c;
  return `<div class="quick">
    <button class="q" data-go="taxi:${city}"><span class="ic">${I.taxi}</span>Naar hotel</button>
    <button class="q" data-go="tab:naslag"><span class="ic">${I.show}</span>Laat zien${cards?`<span class="n">${cards}</span>`:''}</button>
    <button class="q" data-go="praktisch"><span class="ic">${I.sos}</span>Nood</button></div>`;
}
function nextCard(S,n){
  const it = plan(S,n).find(x=>(x.s===' '||x.s==='!') && x.t && x.t>=M(S).now);
  if (!it) return '';
  const [h,mm]=M(S).now.split(':').map(Number), [h2,m2]=it.t.split(':').map(Number), diff=(h2*60+m2)-(h*60+mm);
  return `<div class="next" data-go="dag:${n}"><div style="flex:1;min-width:0"><div class="when">${it.s==='!'?I.lock+' Groep · ':''}Straks · over ${diff} min</div><div class="what">${esc(it.x)}</div></div><div class="time">${it.t}</div></div>`;
}
function transferCard(n){
  const t = X[n]&&X[n].transfer; if(!t) return '';
  return `<div class="card transfer"><div class="eyebrow">Reisdag${inJR(n)?` <span class="jr">JR-pass ${n-JR[0]+1}/7</span>`:''}</div>
  <div class="ft" style="margin-top:6px"><span>${t.van}</span><span class="ar"></span><span>${t.naar}</span></div>
  <dl class="kv">${t.met?`<dt>Vervoer</dt><dd>${esc(t.met)}</dd>`:''}${t.vertrek?`<dt>Vertrek</dt><dd>${t.vertrek}</dd>`:''}${t.bagage?`<dt>Bagage</dt><dd>${esc(t.bagage)}</dd>`:''}</dl></div>`;
}
function excursieBanner(n){
  const e = X[n]&&X[n].excursie; if(!e) return '';
  return `<div class="banner"><b>Optionele excursie: ${e.naam} · nog beslissen</b><span>${esc(e.prijs)} · ${esc(e.beslis)}</span><div class="btns2"><span>Ik ga mee</span><span>Ik ga niet</span></div></div>`;
}
function morgenCard(S,n){
  const d=day(n), groups=plan(S,n).filter(it=>it.s==='!'), prep=(X[n]&&X[n].voorbereiden)||[], t=X[n]&&X[n].transfer;
  return `${sec('Morgen · '+d.dt, 'Hele dag', 'dag:'+n)}
  <div class="card" data-go="dag:${n}" style="cursor:pointer">
   <div class="row"><div class="grow"><div class="t" style="font-size:17px">${t?`${t.van} → ${t.naar}`:esc(d.x)}${inJR(n)?'<span class="jr">JR</span>':''}</div><div class="s">${t&&t.met?esc(t.met):''}</div></div></div>
   ${groups.map(g=>`<div class="mrow" style="border-top:.5px solid var(--line)"><span class="tm">${g.t}</span><span style="flex:1;font-weight:600">${esc(g.x)}</span><span class="lock" style="width:22px;height:22px;border-radius:6px">${I.lock.replace('<svg','<svg width="12" height="12"')}</span></div>`).join('')}
   ${prep.length?`<div style="padding:10px 14px;border-top:.5px solid var(--line)"><div class="glab">Vanavond regelen</div>${prep.map(x=>`<div style="margin-top:4px;font-weight:600">• ${esc(x)}</div>`).join('')}</div>`:''}
   ${meenemen(S,n).length?`<div style="padding:10px 14px 0;border-top:.5px solid var(--line)"><div class="glab">Morgen meenemen</div></div>${meeTags(meenemen(S,n))}`:''}
  </div>`;
}

function meenemen(S,n){
  const p=plan(S,n).filter(it=>it.s!=='x'), items=[...((X[n]&&X[n].meenemen)||[])];
  if (p.some(it=>it.cash)) items.push('Contant geld');
  p.filter(it=>it.b).forEach(it=>items.push('Boekingscode '+it.b));
  return [...new Set(items)];
}
const meeTags = m => `<div class="mee">${m.map(x=>`<span class="mtag">${esc(x)}</span>`).join('')}</div>`;
function meeCard(S,n){ const m=meenemen(S,n); return m.length ? sec('Meenemen vandaag')+`<div class="card">${meeTags(m)}</div>` : ''; }

// ======================= schermen =======================
function vNu(S){
  const mo=S.moment;
  if (mo==='pre') return vNuPre(S);
  if (mo==='na') return vNuNa(S);
  const n=today(S), d=day(n);
  if (mo==='mid') return header(S,d) + nextCard(S,n) + `<div style="height:12px"></div>` + quick(S,n) + meeCard(S,n) + sec('Vandaag','Hele dag','dag:'+n) + planCard(S,n);
  if (mo==='reis') return header(S,d) + nextCard(S,n) + `<div style="height:10px"></div>` + transferCard(n) + `<div style="height:12px"></div>` + quick(S,n) + meeCard(S,n) + sec('Vandaag','Hele dag','dag:'+n) + planCard(S,n);
  if (mo==='avond'){ const p=plan(S,n), dn=p.filter(x=>x.s==='x').length;
    return header(S,d) + quick(S,n) + morgenCard(S,n+1) + sec('Vandaag',`${dn} van ${p.filter(x=>x.s!=='?').length} gedaan`,'dag:'+n) + planCard(S,n); }
  if (mo==='terug'){ const done=S.terug.filter(x=>x.on).length;
    return header(S,d) + quick(S,n) + morgenCard(S,16) + sec('Terugreis', `${done} van ${S.terug.length}`) +
    `<div class="card">${S.terug.map((x,i)=>`<div class="prow tickable ${x.on?'done':''}" data-go="terug:${i}"><span class="cb ${x.on?'on':''}">${x.on?I.check:''}</span><div class="ptext"><span>${esc(x.x)}</span></div></div>`).join('')}</div>`; }
}
function vNuPre(S){
  const done = S.prep.filter(x=>x.on).length;
  const props = [3,9,14].map(n=>({n,it:PLAN_REAL[n][0]}));
  const ch = chaptersOf().filter(c=>c.c!=='VL');
  return `<div class="top"><div class="eyebrow">${TRIP.vandaag}</div><div class="h1">Nog ${TRIP.dagenTot} dagen</div>
  <div class="muted" style="margin-top:4px">Vertrek ${TRIP.vertrek} · ${TRIP.route}</div></div>
  <div style="display:flex;gap:3px;margin:14px 0 4px">${ch.map(c=>`<div style="flex:${c.days.length};height:6px;border-radius:3px;background:${C[c.c].color}"></div>`).join('')}</div>
  <div style="display:flex;gap:3px;font-size:11px;font-weight:700;color:var(--ink2)">${ch.map(c=>`<div style="flex:${c.days.length};overflow:hidden;white-space:nowrap">${C[c.c].code}</div>`).join('')}</div>
  ${syncLine(S)}
  ${sec('Voor vertrek',done+' van '+S.prep.length,'voorbereiding')}
  <div class="card">${S.prep.map((x,i)=>({x,i})).filter(o=>!o.x.on || S.keep.has(o.i)).slice(0,4).map(({x,i})=>`<div class="prow tickable ${x.on?'done':''}" data-go="prep:${i}"><span class="cb ${x.on?'on':''}">${x.on?I.check:''}</span><div class="ptext"><span>${esc(x.x)}</span><div class="s">${x.dl}</div></div></div>`).join('')}</div>
  ${sec('Voorstellen van Claude',props.length+' open')}
  <div class="card">${props.map(({n,it})=>`<div class="row click" data-go="dag:${n}">${badge(n)}<div class="grow"><div class="t">${esc(it.x)}</div><div class="s">${day(n).dt}${it.t?' · '+it.t:''}</div></div><span class="tag dash">?</span></div>`).join('')}</div>
  ${sec('Nog beslissen')}
  <div class="card">${[7,9].map(n=>`<div class="row click" data-go="dag:${n}">${badge(n)}<div class="grow"><div class="t">Excursie ${X[n].excursie.naam}</div><div class="s">${esc(X[n].excursie.beslis)}</div></div>${I.chev}</div>`).join('')}</div>`;
}
function vNuNa(S){
  const L=LOG, tot=L.reduce((a,l)=>a+(l.y||0),0), ate=L.filter(l=>l.k==='eten').length;
  const best=L.filter(l=>l.r===5);
  const wd=Object.keys(W).filter(id=>wstatus(S,id)==='gedaan').length;
  return `<div class="top"><div class="eyebrow">${TRIP.naDatum}</div><div class="h1">Terugblik</div></div>
  <div style="display:flex;gap:3px;margin:14px 0 14px">${chaptersOf().filter(c=>c.c!=='VL').map(c=>`<div style="flex:${c.days.length};height:6px;border-radius:3px;background:${C[c.c].color}"></div>`).join('')}</div>
  <div class="stat"><div class="card"><span class="small muted">Uitgegeven</span><b>${Y(tot)}</b><span class="small muted">${E(tot)}</span></div>
  <div class="card"><span class="small muted">Gegeten</span><b>${ate}</b><span class="small muted">gerechten vastgelegd</span></div>
  <div class="card"><span class="small muted">Wensen</span><b>${wd} van ${Object.keys(W).length}</b><span class="small muted">gedaan</span></div>
  <div class="card"><span class="small muted">Steden</span><b>7</b><span class="small muted">in 16 dagen</span></div></div>
  ${sec('Het lekkerst')}<div class="card">${logRows(best)}</div>
  ${sec('Terugkijken')}<div class="card"><div class="row click" data-go="rv:logboek"><div class="grow"><div class="t">Logboek per dag</div></div>${I.chev}</div><div class="row click" data-go="rv:uitgaven"><div class="grow"><div class="t">Uitgaven</div></div>${I.chev}</div><div class="row click" data-go="tab:wensen"><div class="grow"><div class="t">Wensen die nog open staan</div><div class="s">voor een volgende keer</div></div>${I.chev}</div></div>`;
}
function wRow(S,id,city){
  const w=W[id], st=wstatus(S,id);
  const pls = city ? w.pl.filter(p=>p.c===city) : [];
  return `<div class="wcard" data-go="wens:${id}"><div style="display:flex;gap:8px;align-items:center"><div class="t" style="flex:1">${esc(w.t)}${w.vb?'<span class="vb">voorbeeld</span>':''}</div>${stag(st)}${I.chev}</div>
   <div class="wmeta">${city&&pls.length?`<span class="small muted">${esc(pls.map(p=>p.n).join(' · '))}</span>`:(w.steden.length?w.steden.map(cdot).join(''):'<span class="small muted">Kan overal</span>')}${w.dag?`<span class="small muted">· dag ${w.dag}</span>`:''}${w.pl.some(p=>p.warn)?'<span class="tag warn">tijden onzeker</span>':''}</div></div>`;
}
function chaptersOf(){ const out=[]; D.forEach(d=>{ const last=out[out.length-1]; if(last&&last.c===d.c&&d.c!=='VL') last.days.push(d); else out.push({c:d.c,days:[d]}); }); return out; }
function vReis(S){
  const seg = `<div class="seg">${['route','logboek','uitgaven'].map(v=>`<button class="${S.rv===v?'on':''}" data-go="rv:${v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div>`;
  const head = `<div class="top"><div class="eyebrow">${TRIP.periode} · 7 steden</div><div class="h1">Reis</div></div>${seg}`;
  if (S.rv==='logboek') return head + vLogboek(S);
  if (S.rv==='uitgaven') return head + vUitgaven(S);
  const tn=today(S);
  return head + chaptersOf().map(ch=>{
    const c=C[ch.c], f=ch.days[0], l=ch.days[ch.days.length-1], nights=ch.days.length;
    const hd = ch.c==='VL'
      ? `<div class="chap-head" style="cursor:default"><span class="kanji">✈</span><div><h4>${f.n===1?'Heenvlucht':'Terugvlucht'}</h4><p>${f.dt} · ${esc(f.x)}</p></div></div>`
      : `<div class="chap-head" data-go="stad:${ch.c}"><span class="kanji deco" lang="ja">${c.ja}</span><div style="flex:1"><h4>${c.n}</h4><p>${f.dt}${nights>1?' – '+l.dt.replace(/^\w+ /,''):''} · ${nights} ${nights>1?'nachten':'nacht'} · ${esc(f.hotel)}</p></div>${I.chev}</div>`;
    const stops = ch.days.map(d=>{
      const p=plan(S,d.n), lg=logs(S).filter(x=>x.d===d.n);
      const isNow = trip(S) && d.n===tn, past = trip(S) && d.n<tn;
      let meta;
      if (past||isNow){ const spent=lg.reduce((a,x)=>a+(x.y||0),0), ate=lg.filter(x=>x.k==='eten').length, dn=p.filter(x=>x.s==='x').length; meta=[dn?dn+' gedaan':'', ate?ate+' gegeten':'', spent?Y(spent):''].filter(Boolean).join(' · '); }
      else { const g=p.filter(x=>x.s==='!').length, pl=p.filter(x=>x.s===' ').length, pr=p.filter(x=>x.s==='?').length; meta=[g?g+' vaste tijden':'', pl?pl+' gepland':'', pr?pr+' voorstel':'', X[d.n]&&X[d.n].excursie?'excursie?':''].filter(Boolean).join(' · '); }
      return `<div class="stop ${isNow?'now':''} ${past?'past':''}" data-go="dag:${d.n}">${badge(d.n,isNow?'now':'')}<div class="grow">${isNow?'<div class="here">Je bent hier</div>':''}<div class="t">${d.dt}${inJR(d.n)?'<span class="jr">JR</span>':''}</div><div class="s">${[esc(d.x),meta].filter(Boolean).join(' · ')}</div></div>${I.chev}</div>`;
    }).join('');
    return `<div class="chap" style="--c:${c.color}">${hd}<div class="stops">${stops}</div></div>`;
  }).join('') + `<p class="note"><span class="jr" style="margin-left:0">JR</span> dagen met de JR Railpass van 7 dagen.</p>`;
}
function vLogboek(S){
  const f=S.lf, L=logs(S).filter(l=>f==='alle'||l.k===f);
  const chips = `<div class="chips" style="margin-top:8px">${[['alle','Alles'],['eten','Gegeten'],['gekocht','Gekocht'],['bezocht','Bezocht']].map(([k,t])=>`<button class="chip ${f===k?'on':''}" data-go="lf:${k}">${t}</button>`).join('')}</div>`;
  const days=[...new Set(L.map(l=>l.d))].sort((a,b)=>b-a);
  if (!days.length) return chips+`<p class="note">Nog niets vastgelegd.</p>`;
  return chips + days.map(n=>{ const l=L.filter(x=>x.d===n), s=l.reduce((a,x)=>a+(x.y||0),0); return sec(`Dag ${n} · ${day(n).dt}`, s?Y(s):'', 'dag:'+n)+`<div class="card">${logRows(l.slice().reverse())}</div>`; }).join('');
}
function vUitgaven(S){
  const L=logs(S).filter(l=>l.y), tot=L.reduce((a,l)=>a+l.y,0);
  const cash=L.filter(l=>l.pay==='contant').reduce((a,l)=>a+l.y,0);
  const by={}; L.forEach(l=>{const c=day(l.d).c; by[c]=(by[c]||0)+l.y;}); const max=Math.max(1,...Object.values(by));
  return `<div class="card" style="margin-top:12px"><div class="total"><div class="eyebrow">Totaal uitgegeven</div><div class="big">${Y(tot)}</div><div class="muted" style="font-weight:600">${E(tot)} · koers ${RATE}</div></div>
  <div class="split"><div><span class="small muted">Contant</span><b>${Y(cash)}</b></div><div><span class="small muted">Kaart</span><b>${Y(tot-cash)}</b></div></div></div>
  ${sec('Per stad')}<div class="card" style="padding:6px 0">${Object.keys(C).filter(c=>c!=='VL').map(c=>`<div class="bar" style="--c:${C[c].color}"><span class="lab">${C[c].n}</span><span class="tr"><i style="width:${(by[c]||0)/max*100}%"></i></span><span class="v">${by[c]?Y(by[c]):'–'}</span></div>`).join('')}</div>
  ${sec('Tax-free gekocht')}<div class="card">${logRows(L.filter(l=>l.tf))}</div>
  ${sec('Per dag')}<div class="card">${[...new Set(L.map(l=>l.d))].map(n=>{const s=L.filter(l=>l.d===n).reduce((a,l)=>a+l.y,0);return `<div class="row click" data-go="dag:${n}">${badge(n)}<div class="grow"><div class="t">${day(n).dt}</div><div class="s">${L.filter(l=>l.d===n).length} uitgaven</div></div><div style="text-align:right;font-weight:700">${Y(s)}<div class="small muted" style="font-weight:500">${E(s)}</div></div></div>`;}).join('')}</div>`;
}
function vDag(S,n){
  const d=day(n), c=C[d.c], lg=logs(S).filter(x=>x.d===n), spent=lg.reduce((a,x)=>a+(x.y||0),0);
  const notes = Object.entries(SPIEK).filter(([,s])=>s.steden&&s.steden.includes(d.c));
  const prepTonight = X[n]&&X[n].voorbereiden;
  return `${backBtn(S)}
  <div style="display:flex;gap:14px;align-items:center;margin-top:2px">${badge(n,'big')}<div><div class="eyebrow">Dag ${n} van 16${trip(S)&&n===today(S)?' · vandaag':''}</div><div class="h2">${d.dt}</div>
  ${d.c!=='VL'?`<a class="cdot click" data-go="stad:${d.c}" style="--c:${c.color};margin-top:4px;min-height:28px"><i></i>${c.n} ${JA(c.ja)}</a>`:''}</div></div>
  ${excursieBanner(n)}
  ${X[n]&&X[n].transfer?'<div style="height:10px"></div>'+transferCard(n):''}
  ${sec('Programma')}<div class="card"><div class="row"><div class="grow"><div class="t">${esc(d.x)}</div><div class="s">${d.vrij?'Geen groepsprogramma':'Met de groep'}</div></div></div>
  ${d.hotel?`<div class="row"><div class="grow"><div class="s" style="margin:0">Vannacht</div><div class="t">${esc(d.hotel)}</div></div>${d.hotel!=='minshuku'||true?`<button class="mini" data-go="taxi:${d.c}">${I.taxi} Taxi</button>`:''}</div>`:''}</div>
  ${prepTonight?sec('De avond ervoor regelen')+`<div class="card">${prepTonight.map(x=>`<div class="row"><div class="grow">${esc(x)}</div></div>`).join('')}</div>`:''}
  ${sec('Plan')}${planCard(S,n)}
  ${notes.map(([id,s])=>sec('Goed om te weten')+`<div class="card"><div class="row click" data-go="spiek:${id}"><div class="grow"><div class="t">${s.t}</div><div class="s">${esc(s.items[0])}</div></div>${I.chev}</div></div>`).join('')}
  ${lg.length?sec('Vastgelegd', spent?Y(spent)+' · '+E(spent):'')+`<div class="card">${logRows(lg)}</div>`:''}`;
}
function vStad(S,code){
  const c=C[code], days=D.filter(d=>d.c===code);
  const wishes=Object.keys(W).filter(id=>W[id].steden.includes(code)), anywhere=Object.keys(W).filter(id=>!W[id].steden.length);
  const notes = Object.entries(SPIEK).filter(([,s])=>s.steden&&s.steden.includes(code));
  const spent=logs(S).filter(l=>day(l.d).c===code).reduce((a,l)=>a+(l.y||0),0);
  const h=HOTEL[code];
  return `${backBtn(S)}
  <div style="position:relative;margin-top:2px"><div class="deco" lang="ja" style="position:absolute;right:-6px;top:-14px;font-size:96px;color:${c.color};opacity:.16;line-height:1">${c.ja}</div>
  <div class="eyebrow">${days[0].dt} – ${days[days.length-1].dt} · ${days.length} ${days.length>1?'nachten':'nacht'}</div><div class="h1">${c.n}</div></div>
  <div class="cityline" style="--c:${c.color}"></div>
  ${sec('Hotel')}<div class="card"><div class="row"><div class="grow"><div class="t">${esc(days[0].hotel)} <span class="vb">volgt</span></div>${h?`<div class="s">${JA(h.ja)} · ${h.tel}</div>`:''}</div></div>
  <div class="row" style="gap:8px"><button class="mini grow1" data-go="taxi:${code}">${I.taxi} Toon aan taxi</button><button class="mini grow1" data-go="toast:Opent Apple Kaarten">${I.pin} Kaarten</button></div></div>
  ${sec('Dagen')}<div class="card">${days.map(d=>`<div class="row click" data-go="dag:${d.n}">${badge(d.n, trip(S)&&d.n===today(S)?'now':'')}<div class="grow"><div class="t">${d.dt}${inJR(d.n)?'<span class="jr">JR</span>':''}</div><div class="s">${esc(d.x)}</div></div>${I.chev}</div>`).join('')}</div>
  ${notes.length?sec('Goed om te weten')+`<div class="card">${notes.map(([id,s])=>`<div class="row click" data-go="spiek:${id}"><div class="grow"><div class="t">${s.t}</div></div>${I.chev}</div>`).join('')}</div>`:''}
  ${sec('Wensen hier')}<div class="card">${wishes.length?wishes.map(id=>wRow(S,id,code)).join(''):'<div class="row muted small">Nog geen wensen voor '+c.n+'.</div>'}</div>
  ${sec('Kan overal')}<div class="card">${anywhere.map(id=>wRow(S,id)).join('')}</div>
  ${spent?sec('Uitgegeven in '+c.n, Y(spent)+' · '+E(spent), 'rv:uitgaven'):''}`;
}
function vWensen(S){
  const f=S.wf;
  const ids=Object.keys(W).filter(id=> f==='alle' ? true : f==='overal' ? !W[id].steden.length : W[id].steden.includes(f));
  const cities=Object.keys(C).filter(c=>c!=='VL');
  return `<div class="top"><div class="eyebrow">${Object.keys(W).length} wensen</div><div class="h1">Wensen</div></div>
  <div class="chips" style="margin-top:12px"><button class="chip ${f==='alle'?'on':''}" data-go="wf:alle">Alle</button><button class="chip ${f==='overal'?'on':''}" data-go="wf:overal">Kan overal</button>
  ${cities.map(c=>`<button class="chip ${f===c?'on':''}" data-go="wf:${c}" style="--c:${C[c].color}"><i></i>${C[c].n}</button>`).join('')}</div>
  <div class="card" style="margin-top:10px">${ids.length?ids.map(id=>wRow(S,id, f.length===2?f:null)).join(''):'<div class="row muted small">Geen wensen hier.</div>'}</div>`;
}
function vWens(S,id){
  const w=W[id], st=wstatus(S,id), bought=logs(S).filter(l=>l.w===id);
  const cards=Object.entries(K).filter(([,k])=>k.wens===id);
  return `${backBtn(S)}
  <div class="h2" style="margin-top:2px">${esc(w.t)}</div>
  <div class="wmeta" style="margin-top:10px">${stag(st)}${w.dag?`<span class="tag ${st==='gedaan'?'':'dash'}">dag ${w.dag}${st==='gedaan'?'':' · voorstel'}</span>`:''}${w.budget?`<span class="tag">${w.budget} ≈ ${Y(100*RATE)}</span>`:''}</div>
  ${bought.length?sec('Gedaan')+`<div class="card">${logRows(bought)}</div>`:''}
  ${cards.length?sec('Laat zien')+`<div class="ktiles">${cards.map(([cid,k])=>ktile(cid,k)).join('')}</div>`:''}
  ${w.pl.length?sec('Plekken', w.pl.length+''):''}
  ${w.pl.length?`<div class="card">${w.pl.map((p,i)=>placeCard(S,id,p,i)).join('')}</div>`:''}
  ${sec('Uitgezocht')}<div class="card"><div class="row"><div class="grow" style="line-height:1.45">${esc(w.sum)}<div class="small muted" style="margin-top:6px">${w.chk?'Nagekeken op '+w.chk+' · bronnen in de wens':''}</div></div></div></div>
  <div style="margin-top:12px">${st==='gedaan'?'<button class="btn soft block" data-go="toast:Wens staat weer open">Toch niet gedaan</button>':`<button class="btn primary block" data-go="toast:Op gedaan gezet · gaat mee bij de volgende verbinding">${I.check.replace('<svg','<svg width="17" height="17"')} Gedaan</button>`}</div>`;
}
const ktile = (id,k) => `<div class="ktile" data-go="kaartje:${id}"><div class="t">${esc(k.t)}</div><div>${JA(k.ja.replace(/\n/g,''))}</div></div>`;
function placeCard(S,id,p,i){
  const w=W[id], days=D.filter(d=>d.c===p.c), tn=today(S);
  const av = days.map(d=>{ const cls = p.dicht===undefined ? '' : closed(p.dicht,d.date) ? 'dicht' : 'open'; return `<span class="av ${cls} ${w.dag===d.n?'plan':''}">${d.dt.replace(' mei','')}</span>`; }).join('');
  const hrs = [p.open?'open '+p.open:'', p.dicht&&p.dicht.length?'dicht '+p.dicht.join(', '):'', p.dicht===undefined?'openingstijden onbekend':''].filter(Boolean).join(' · ');
  let todayLine='';
  if (trip(S) && tn>=1 && tn<=16 && day(tn).c===p.c){ const td=day(tn); todayLine = p.dicht===undefined ? `<div class="today">Vandaag: onbekend of het open is</div>` : closed(p.dicht,td.date) ? `<div class="today dicht">Vandaag dicht</div>` : `<div class="today open">Vandaag open${p.open?' tot '+p.open.split('–')[1]:''}</div>`; }
  return `<div class="place"><div class="t">${esc(p.n)}${p.ja?' '+JA(p.ja,'muted'):''}</div>
  <div class="s">${cdot(p.c)}${p.plaats?' · '+p.plaats:''}${p.contant?' · <span class="tag warn">alleen contant</span>':''}</div><div class="s">${hrs}</div>${todayLine}
  <div class="avail">${av}</div>${p.warn?`<div class="warnbox">⚠ ${esc(p.warn)}</div>`:''}
  <div class="acts"><button class="mini grow1" data-go="plek:${id}:${i}">${I.show} Toon</button><button class="mini grow1" data-go="toast:Opent Apple Kaarten: ${esc(p.n)}">${I.pin} Kaart</button></div></div>`;
}
function vNaslag(S){
  const done=S.prep.filter(x=>x.on).length;
  return `<div class="top"><div class="eyebrow">Werkt altijd, ook offline</div><div class="h1">Naslag</div></div>
  ${sec('Laat zien')}
  <div class="ktiles"><div class="ktile" data-go="taxi:OS"><div class="t">Naar het hotel</div><div>${JA('この住所までお願いします。')}</div></div>${Object.entries(K).map(([id,k])=>ktile(id,k)).join('')}</div>
  ${sec('Zinnen','Alle '+ZIN.length,'zinnen')}
  <div class="card">${ZIN.slice(0,3).map((z,i)=>zinRow(z,i)).join('')}</div>
  ${sec('Spiekbriefjes')}
  <div class="card">${Object.entries(SPIEK).map(([id,s])=>`<div class="row click" data-go="spiek:${id}"><div class="grow"><div class="t">${s.t}</div><div class="s">${s.items.length} punten${s.steden?' · '+s.steden.map(c=>C[c].n).join(', '):''}</div></div>${I.chev}</div>`).join('')}</div>
  ${sec('Praktisch')}
  <div class="card"><div class="row click" data-go="praktisch"><div class="grow"><div class="t">Noodnummers, contacten en hotels</div><div class="s">110 politie · 119 ambulance en brandweer</div></div>${I.chev}</div>
  <div class="row click" data-go="voorbereiding"><div class="grow"><div class="t">Voor vertrek</div><div class="prog"><i style="width:${done/S.prep.length*100}%"></i></div></div><span class="small muted">${done}/${S.prep.length}</span>${I.chev}</div>
  <div class="row click" data-go="sync"><div class="grow"><div class="t">Synchronisatie</div><div class="s">${trip(S)&&S.offline?'1 afvinking wacht':'Alles bijgewerkt'}</div></div>${I.chev}</div></div>`;
}
const zinRow = (z,i) => `<div class="zin"><div style="flex:1;min-width:0"><div>${JA(z[1])}</div><div class="r">${z[2]} · ${esc(z[0])}</div></div><button class="speak" data-go="say:${i}" aria-label="Uitspreken">${I.speak}</button></div>`;
function vKaartje(S,id){
  const k=K[id];
  return `<div class="show" data-go="back">${JA(esc(k.ja),'phrase')}
  ${k.tel?`<div class="tel">${k.tel}</div>`:''}
  <div class="nl"><b>${esc(k.nl)}</b>${k.telnl?'<br>'+esc(k.telnl):''}<div class="hint">Tik ergens om te sluiten · scherm blijft aan</div></div></div>`;
}
function vTaxi(S,code){
  const h=HOTEL[code]||{ja:'（ホテル名）',addr:'〒000-0000\n（住所）',tel:'000-000-0000'};
  return `<div class="show" data-go="back">${JA('この住所まで\nお願いします。','lead')}
  ${JA(h.ja,'name')}${JA(esc(h.addr),'addr')}<div class="tel">☎ ${h.tel}</div>
  <div class="nl"><b>Naar dit adres, alstublieft.</b><br>Hotel ${C[code].n} · naam, adres en nummer komen uit praktisch.md <span class="vb">voorbeeld</span><div class="hint">Tik ergens om te sluiten · scherm blijft aan</div></div></div>`;
}
function vPlek(S,wid,i){
  const p=W[wid].pl[i];
  return `<div class="show" data-go="back">${JA('ここへ\n行きたいです。','lead')}
  ${JA(p.ja||p.n,'name')}${p.addr?`<div class="addr" style="font-size:22px">${esc(p.addr)}</div>`:''}
  <div class="nl"><b>Ik wil hierheen.</b><br>${esc(p.n)} · ${C[p.c].n}${p.plaats?', '+p.plaats:''}<div class="hint">Tik ergens om te sluiten · scherm blijft aan</div></div></div>`;
}
function vZinnen(S){ return `${backBtn(S)}<div class="h2">Zinnen</div><div class="card" style="margin-top:12px">${ZIN.map((z,i)=>zinRow(z,i)).join('')}</div><p class="note">De luidspreker gebruikt de Japanse stem van je iPhone.</p>`; }
function vSpiek(S,id){ const s=SPIEK[id]; return `${backBtn(S)}<div class="h2">${s.t}</div><div class="card" style="margin-top:12px">${s.items.map((x,i)=>`<div class="row" style="align-items:flex-start"><span class="tag">${i+1}</span><div class="grow" style="line-height:1.45">${esc(x)}</div></div>`).join('')}</div>`; }
function vPraktisch(S){
  const tel=(t,s,num)=>`<div class="telrow" data-go="toast:Belt ${num}"><div><div style="font-weight:700">${t}</div>${s?`<div class="s">${s}</div>`:''}</div><span class="num">${num} ${I.sos}</span></div>`;
  return `${backBtn(S)}<div class="h2">Praktisch</div>
  ${sec('Noodnummers')}<div class="card">${tel('Politie','ook bij verlies of diefstal','110')}${tel('Ambulance en brandweer','','119')}</div>
  ${sec('Contacten')}<div class="card"><div class="row"><div class="grow"><div class="t">Reisleider Sawadee</div><div class="s">nummer volgt</div></div></div>
  <div class="row"><div class="grow"><div class="t">Noodlijn verzekeraar</div><div class="s">nummer volgt</div></div></div>
  <div class="row"><div class="grow"><div class="t">Nederlandse ambassade, Tokyo</div><div class="s">nummer volgt</div></div></div></div>
  ${sec('Hotels')}<div class="card">${chaptersOf().filter(ch=>ch.c!=='VL').map(ch=>`<div class="row"><span class="cdot" style="--c:${C[ch.c].color}"><i></i></span><div class="grow"><div class="t">${esc(ch.days[0].hotel)}</div><div class="s">${C[ch.c].n} · ${ch.days[0].dt}</div></div><button class="mini" data-go="taxi:${ch.c}">${I.taxi} Taxi</button></div>`).join('')}</div>
  ${sec('Telefoon kwijt of leeg')}<div class="card"><div class="row click" data-go="kaartje:kwijt"><div class="grow"><div class="t">Kaartje "groep kwijt"</div><div class="s">met het nummer van de reisleider</div></div>${I.chev}</div>
  <div class="row"><div class="grow"><div class="t">Papieren noodblad</div><div class="s">Claude maakt het uit praktisch.md; print het voor vertrek</div></div></div></div>`;
}
function vPrep(S){
  const done=S.prep.filter(x=>x.on).length;
  return `${backBtn(S)}<div class="h2">Voor vertrek</div><div class="muted" style="margin-top:4px">${done} van ${S.prep.length} klaar</div>
  <div class="card" style="margin-top:12px">${S.prep.map((x,i)=>`<div class="prow tickable ${x.on?'done':''}" data-go="prep:${i}"><span class="cb ${x.on?'on':''}">${x.on?I.check:''}</span><div class="ptext"><span>${esc(x.x)}</span>${x.dl?`<div class="s">${x.dl}</div>`:''}</div></div>`).join('')}</div>
  ${sec('Terugreis','dag 15 en 16')}<div class="card">${S.terug.map(x=>`<div class="row"><div class="grow">${esc(x.x)}</div></div>`).join('')}</div>`;
}
function vSync(S){
  const off = trip(S) && S.offline;
  return `${backBtn(S)}<div class="h2">Synchronisatie</div>
  <div class="card" style="margin-top:12px">
   <div class="row"><div class="grow"><div class="t">Verbinding</div></div><span class="${off?'tag warn':'tag'}">${off?'offline':'online'}</span></div>
   <div class="row"><div class="grow"><div class="t">Laatst bijgewerkt</div><div class="s">${off?'vandaag 12:58':'zojuist'}</div></div></div>
   <div class="row"><div class="grow"><div class="t">Wacht op verzending</div><div class="s">${off?'Afgevinkt: Lunch: okonomiyaki (13:05)':'niets'}</div></div><span class="tag">${off?1:0}</span></div>
   <div class="row"><div class="grow"><div class="t">GitHub-token</div><div class="s">geldig tot ${TRIP.tokenTot}</div></div><span class="tag">✓</span></div>
   <div class="row"><div class="grow"><div class="t">Laatste fout</div><div class="s">geen</div></div></div></div>
  <div style="margin-top:12px"><button class="btn primary block" data-go="toast:${off?'Geen verbinding, probeert het later opnieuw':'Bijgewerkt'}">Nu bijwerken</button></div>
  <p class="note">Verloopt het token of faalt het bijwerken een dag lang, dan staat dat bovenaan Nu.</p>`;
}
const KJ={'〇':0,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9}, KM={'十':10,'百':100,'千':1000};
// 3万2千 → 32000, 千五百 → 1500, 1万5千 → 15000
function kanjiNum(str){ let total=0,sec=0,num=0; for(const ch of str){ if(ch in KJ || /[0-9]/.test(ch)) num=num*10+(ch in KJ?KJ[ch]:+ch); else if(ch in KM){ sec+=(num||1)*KM[ch]; num=0; } else if(ch==='万'){ total+=((sec+num)||1)*10000; sec=0; num=0; } } return total+sec+num; }
function vYen(S){
  const tabs = `<div class="seg" style="grid-template-columns:1fr 1fr;margin:0 0 10px">${[['yen','¥ ⇄ €'],['maten','Maten']].map(([k,t])=>`<button class="${S.tool===k?'on':''}" data-go="tool:${k}">${t}</button>`).join('')}</div>`;
  const wrap = body => `<div class="dim" data-go="close"></div><div class="sheet"><div class="grab"></div>${tabs}${body}</div>`;
  if (S.tool==='maten') return wrap(vMaten(S));
  const kj = S.dir==='y' && S.kanji;
  const v = kj ? kanjiNum(S.kin) : (parseInt(S.yin||'0',10)||0);
  const yenV = S.dir==='y' ? v : Math.round(v*RATE);
  const from = kj ? `<span lang="ja" class="ja">${esc(S.kin||'〇')}円</span>` : S.dir==='y' ? Y(v) : '€'+fmt(v);
  const to = S.dir==='y' ? `${kj?Y(v)+' · ':''}≈ €${(v/RATE).toFixed(2).replace('.',',')}` : '≈ '+Y(yenV);
  const excl = Math.round(yenV/1.1), ok = excl>=TAXFREE.drempel;
  const tf = S.dir==='y' && v>0 ? `<div class="tfline ${ok?'ok':''}">${ok?'✓ Tax-free mogelijk':'Geen tax-free'} · zonder btw ${Y(excl)}${ok?` · btw ${Y(yenV-excl)}`:` · nog ${Y(TAXFREE.drempel-excl)} tot de grens`}</div>` : '';
  const keys = kj ? ['一','二','三','四','五','六','七','八','九','〇','十','百','千','万','⌫'] : ['1','2','3','4','5','6','7','8','9','000','0','⌫'];
  return wrap(`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
    <button class="mini" data-go="swap">⇅ ${S.dir==='y'?'¥ → €':'€ → ¥'}</button>${S.dir==='y'?`<button class="mini ${kj?'on':''}" data-go="kanji">${kj?'123':'<span lang="ja" class="ja">漢字</span> prijs'}</button>`:''}</div>
  <div class="conv"><div class="from">${from}</div><div class="to">${to}</div>${tf}</div>
  ${kj?'':`<div class="presets">${(S.dir==='y'?[500,1000,5000,10000]:[5,10,50,100]).map(p=>`<button data-go="preset:${p}">${S.dir==='y'?Y(p):'€'+p}</button>`).join('')}</div>`}
  <div class="keys ${kj?'k5':''}">${keys.map(k=>`<button data-go="key:${k}" ${kj&&k!=='⌫'?'lang="ja" class="ja"':''}>${k}</button>`).join('')}</div>
  <div class="rate">¥1.000 ≈ €${(1000/RATE).toFixed(2).replace('.',',')} · koers van ${TRIP.koersDatum} · tax-free vanaf ${Y(TAXFREE.drempel)} zonder btw <span class="vb">regels nakijken</span></div>`);
}
function vMaten(S){
  return `<div class="glab" style="margin:4px 0 6px">Schoenen · Japanse maat is voetlengte in cm</div>
  <div class="sz">${SCHOEN.map(([eu,jp])=>`<div class="${eu===MIJN.schoen?'me':''}"><small>EU ${eu}</small><b>${jp}</b></div>`).join('')}</div>
  <div class="glab" style="margin:14px 0 6px">Kleding · Japanse maten vallen kleiner</div>
  <div class="sz">${KLEDING.map(([eu,jp])=>`<div class="${eu===MIJN.kleding?'me':''}"><small>thuis ${eu}</small><b>${jp}</b></div>`).join('')}</div>
  <div class="card" style="margin-top:14px;box-shadow:none;background:var(--surface2)"><div class="row"><div class="grow"><div class="t">Jouw maten <span class="vb">voorbeeld</span></div><div class="s">Schoen EU ${MIJN.schoen} · voet ${MIJN.voet} · kleding ${MIJN.kleding}</div></div></div></div>
  <p class="note">Een indicatie; merken verschillen. Je voet thuis meten in cm is betrouwbaarder dan omrekenen. Je maten staan in praktisch.md.</p>`;
}
const backBtn = S => `<button class="back" data-go="back">${I.back}<span>${S.stack.length>1?'Terug':({nu:'Nu',reis:'Reis',wensen:'Wensen',naslag:'Naslag'})[S.tab]}</span></button>`;

function screenHTML(S){
  const top=S.stack[S.stack.length-1];
  let body, full=false;
  if (!top) body = {nu:vNu,reis:vReis,wensen:vWensen,naslag:vNaslag}[S.tab](S);
  else if (top.v==='kaartje'){ full=true; body=vKaartje(S,top.id); }
  else if (top.v==='taxi'){ full=true; body=vTaxi(S,top.id); }
  else if (top.v==='plek'){ full=true; body=vPlek(S,top.w,top.i); }
  else body = ({dag:()=>vDag(S,top.id),stad:()=>vStad(S,top.id),wens:()=>vWens(S,top.id),zinnen:()=>vZinnen(S),spiek:()=>vSpiek(S,top.id),praktisch:()=>vPraktisch(S),voorbereiding:()=>vPrep(S),sync:()=>vSync(S)})[top.v]();
  const tabs = [['nu','Nu',I.tabNu],['reis','Reis',I.tabReis],['yen','',''],['wensen','Wensen',I.tabWens],['naslag','Naslag',I.tabNaslag]];
  const off = trip(S) && S.offline && S.moment!=='na';
  return `<div class="status"><span>${M(S).t}</span><span style="display:flex;gap:6px;align-items:center"><span style="font-size:12px">${off?'Geen bereik':'4G'}</span><span class="bat"></span></span></div>
  ${full?body:`<div class="screen">${body}</div>
  <nav class="tabbar">${tabs.map(([k,t,ic])=> k==='yen' ? `<button class="tab yen" data-go="sheet:yen" aria-label="Yen omrekenen"><span class="yb">¥⇄€</span></button>` : `<button class="tab ${S.tab===k&&!S.stack.length?'on':''}" data-go="tab:${k}">${ic}${t}</button>`).join('')}</nav>`}
  ${S.sheet==='yen'?vYen(S):''}
  ${S.toast?`<div class="toast">${esc(S.toast)}</div>`:''}
  <div class="homebar" style="${full?'background:#111':''}"></div>`;
}

// ======================= interactie =======================
function act(S,go){
  const [a,...r]=go.split(':'); const v=r.join(':');
  // afgevinkte punten op Nu blijven staan (met vinkje) tot je het scherm verlaat, zodat een mistik te herstellen is
  if (['tab','back','dag','stad','wens','kaartje','taxi','plek','spiek','zinnen','praktisch','voorbereiding','sync','rv'].includes(a)) S.keep=new Set();
  const push=o=>S.stack.push(o);
  S.toast=null;
  switch(a){
    case 'tab': S.tab=v; S.stack=[]; S.sheet=null; break;
    case 'back': S.stack.pop(); break;
    case 'dag': push({v:'dag',id:+v}); break;
    case 'stad': push({v:'stad',id:v}); break;
    case 'wens': push({v:'wens',id:v}); break;
    case 'kaartje': push({v:'kaartje',id:v}); break;
    case 'taxi': push({v:'taxi',id:v}); break;
    case 'plek': { const [w,i]=v.split(':'); push({v:'plek',w,i:+i}); break; }
    case 'spiek': push({v:'spiek',id:v}); break;
    case 'zinnen': case 'praktisch': case 'voorbereiding': case 'sync': push({v:a}); break;
    case 'rv': S.rv=v; S.tab='reis'; S.stack=[]; break;
    case 'wf': S.wf=v; break;
    case 'lf': S.lf=v; break;
    case 'sheet': S.sheet=v; S.yin=''; S.kin=''; break;
    case 'tool': S.tool=v; break;
    case 'kanji': S.kanji=!S.kanji; S.kin=''; S.yin=''; break;
    case 'close': S.sheet=null; break;
    case 'swap': S.dir=S.dir==='y'?'e':'y'; S.yin=''; break;
    case 'preset': S.yin=v; break;
    case 'key': if (S.kanji && S.dir==='y'){ S.kin = v==='⌫' ? S.kin.slice(0,-1) : (S.kin+v).slice(0,12); break; } S.yin = v==='⌫' ? S.yin.slice(0,-1) : (S.yin==='0'?'':S.yin)+v; if(S.yin.length>9) S.yin=S.yin.slice(0,9); break;
    case 'tick': { const [n,i]=v.split(':').map(Number); const it=S.plans[n][i]; it.s = it.s==='x'?' ':'x'; S.toast = S.offline?'Afgevinkt · gaat mee bij de volgende verbinding':'Afgevinkt'; break; }
    case 'prep': { const x=S.prep[+v]; x.on=!x.on; if(x.on) S.keep.add(+v); break; }
    case 'terug': { const x=S.terug[+v]; x.on=!x.on; break; }
    case 'say': { try { const u=new SpeechSynthesisUtterance(ZIN[+v][1]); u.lang='ja-JP'; speechSynthesis.speak(u); } catch(e){} break; }
    case 'toast': S.toast=v; break;
  }
}
// Reis opent op vandaag: de huidige dag komt net onder de kop in beeld
function scrollToToday(sc){ const now=sc.querySelector('.stop.now'); if(!now) return; sc.scrollTop += now.getBoundingClientRect().top - sc.getBoundingClientRect().top - 140; }
function mount(el,S,interactive){
  el.className='phone'; el.dataset.theme=S.theme;
  el.innerHTML=screenHTML(S);
  if(!interactive) return;
  el.onclick=e=>{ const t=e.target.closest('[data-go]'); if(!t) return; e.preventDefault(); const go=t.dataset.go; act(S,go); mount(el,S,true);
    if(S.toast){ clearTimeout(el._t); el._t=setTimeout(()=>{S.toast=null;mount(el,S,true);},1800); }
    const sc=el.querySelector('.screen'); if(sc && /^(dag|stad|wens|tab|back|zinnen|spiek|praktisch|voorbereiding|sync|rv)/.test(go)) sc.scrollTop=0;
    if(sc && (go==='tab:reis' || go==='rv:route')) scrollToToday(sc); };
}

// ======================= opstart =======================
const gal=(document.documentElement.dataset.gallery||'').trim();
const root=document.getElementById('root');
const CAP = {
  'nu':['Nu · dag 3, middag','Wat er straks is, drie grote knoppen, je plan. Bij de koksmes-taak staan de kaartjes klaar.'],
  'avond':['Nu · dag 3, avond','Morgen: reisdag naar Kyoto met de vaste groepstijden en wat je vanavond regelt.'],
  'reisdag':['Nu · dag 4, reisdag','Eerstvolgende groepstijd, de reis van Osaka naar Kyoto en de bagage.'],
  'terug':['Nu · dag 15, avond','Morgen naar huis, met de checklist voor de terugreis.'],
  'na':['Nu · na de reis','Terugblik: uitgaven, gerechten, wensen.'],
  'vertrek':['Nu · vóór vertrek','Aftellen, checklist, voorstellen en excursies die nog besloten moeten worden.'],
  'nu-donker':['Donker','Dag 3, avond.'],
  'reis':['Reis','Treinlijn met de JR-dagen gemarkeerd.'],
  'dag4':['Dag 4, reisdag','Transfer, vaste groepstijden, wat je de avond ervoor regelt.'],
  'dag7':['Dag 7, excursie','Nara: nog beslissen, met prijs en tot wanneer.'],
  'dag10':['Dag 10, Kisovallei','Koffer vooruit naar Mishima, dagrugzak mee.'],
  'dag12':['Dag 12, Fuji Five Lakes','Minshuku bij een familie, contant geld, spiekbrief.'],
  'dag2':['Dag 2, afgelopen','Plan wordt dagboek, met contant of kaart.'],
  'stad':['Stad: Osaka',''],
  'wensen':['Wensen',''],
  'wens':['Wens met plekken','Kaartjes bij de wens, per plek Toon en Kaart, vandaag open of dicht.'],
  'wens-hi':['Waarschuwing','Dicht op ma 24 mei, open op di 25 mei.'],
  'naslag':['Naslag','Kaartjes met Nederlandse titel, zinnen met uitspraak, spiekbriefjes.'],
  'kaartje':['Laat zien','Regel per zinsdeel, tik ergens om te sluiten.'],
  'taxi':['Naar het hotel','Hotelnaam en adres het grootst, met telefoonnummer.'],
  'kwijt':['Groep kwijt','Met het nummer van de reisleider.'],
  'plek':['Toon een plek','Elke plek uit een wens kun je zo laten zien.'],
  'yen':['¥ ⇄ €','Met tax-free-controle.'],
  'kanji':['Prijs in kanji','3万2千円 wordt ¥32.000.'],
  'maten':['Maten','Schoen en kleding, met jouw maat gemarkeerd.'],
  'uitgaven':['Uitgaven','Contant en kaart apart.'],
  'logboek':['Logboek',''],
  'zinnen':['Zinnen','Met uitspreken.'],
  'praktisch':['Praktisch','Noodnummers als grote rijen, plus wat je doet als je telefoon kwijt is.'],
  'sync':['Synchronisatie','Wachtrij, laatste update, token, fouten.'],
};
if (gal){
  document.getElementById('ctrl').remove();
  root.innerHTML = '<div class="gal">'+gal.split(',').map(k=>`<figure><div data-k="${k}"></div><figcaption><b>${CAP[k][0]}</b><small>${CAP[k][1]}</small></figcaption></figure>`).join('')+'</div>';
  root.querySelectorAll('[data-k]').forEach(el=>{ const p=PRESETS[el.dataset.k]; mount(el, mkState(JSON.parse(JSON.stringify(p))), false); const sc=el.querySelector('.screen'); if(sc && p.tab==='reis' && !p.stack && !p.rv) scrollToToday(sc); });
} else {
  let S=mkState(); const ph=document.createElement('div'); root.appendChild(ph); mount(ph,S,true);
  const ctrl=document.getElementById('ctrl');
  const draw=()=>{ ctrl.innerHTML=`<h2>Japan-app · mock</h2><p>Klikbaar ontwerp. Programma, data en wensen zijn echt. Hotels, groepstijden, logboek, bedragen, JR-dagen en excursieprijzen zijn voorbeelden.</p>
    <div class="grp"><span>Moment</span>${Object.entries(MOMENT).map(([k,m])=>`<button class="${S.moment===k?'on':''}" data-m="${k}">${m.label}</button>`).join('')}</div>
    <div class="grp"><span>Weergave</span><button class="${S.theme==='light'?'on':''}" data-t="light">Licht</button><button class="${S.theme==='dark'?'on':''}" data-t="dark">Donker</button></div>
    <div class="grp"><span>Verbinding</span><button class="${S.offline?'':'on'}" data-o="0">Online</button><button class="${S.offline?'on':''}" data-o="1">Offline</button></div>`; };
  const mb=document.createElement('button'); mb.className='mockbtn'; mb.textContent='mock ⚙︎'; document.body.appendChild(mb);
  mb.onclick=()=>ctrl.classList.toggle('open');
  ctrl.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.m){ S=mkState({moment:b.dataset.m,theme:S.theme,offline:S.offline}); } if(b.dataset.t){ S.theme=b.dataset.t; const tc=document.querySelector('meta[name=theme-color]'); if(tc) tc.content = S.theme==='dark'?'#0E0E11':'#F5F4F0'; } if(b.dataset.o) S.offline=b.dataset.o==='1'; draw(); mount(ph,S,true); if(b.dataset.m) ctrl.classList.remove('open'); };
  draw();
}
