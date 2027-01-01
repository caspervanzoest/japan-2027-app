// Japan-app. Openbare code zonder reisgegevens: alles over de reis komt uit window.DATA.
// Optioneel: window.JAPAN_KUST (vendor/japan-kust.js) en window.SYNC (sync.js), die vinkjes naar GitHub brengt.
(() => {
'use strict';
const BASE = new URL('.', document.currentScript.src).href;
const DATA = window.DATA;                                    // sync.js ververst de inhoud van deze objecten op hun plek
const { RATE, KOERS, C, D, X, PLAN, LOG, TAXFREE, SCHOEN, KLEDING, HOTEL, W, K, ZIN, SPIEK, PREP, TERUG, KAART = [], CONTACT, VOORBEELD: VB } = DATA;
const NOOD = [{ n: 'Politie', tel: '110' }, { n: 'Ambulance en brandweer', tel: '119' }];

// ---------- dagen ----------
const dagenTot = () => Math.max(0, dagenTussen(new Date(), D[0].date));
const dagenTussen = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const gids = () => CONTACT.find(x => x.gids);                // de reisleider, bovenaan Hulp
const belRij = x => row({ href: x.tel && 'tel:' + x.tel.replace(/[^\d+]/g, ''), t: esc(x.n), s: esc(x.s), end: x.tel ? `<b>${esc(x.tel)}</b>` : '' });
const LAST = D.length;
const day = n => D[n - 1];
const WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
const periode = () => { const a = D[0].date, b = D[D.length - 1].date, m = d => d.toLocaleDateString('nl-NL', { month: 'long' }); return `${a.getDate()}${m(a) === m(b) ? '' : ' ' + m(a)} – ${b.getDate()} ${m(b)} ${b.getFullYear()}`; };
const real = c => !!(C[c] && C[c].ll);                       // een stad, geen vluchtdag
const STEDEN = [...new Set(D.map(d => d.c))].filter(real);   // op reisvolgorde
const daysOf = c => D.filter(d => d.c === c);
const longDate = d => { const s = d.date.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };
const span = c => { const a = daysOf(c), l = a[a.length - 1]; return a.length > 1 ? `${a[0].dt} t/m ${l.dt}` : a[0].dt; };
const nights = c => { const n = daysOf(c).length; return n + (n === 1 ? ' nacht' : ' nachten'); };
const jrDay = n => DATA.JR && n >= DATA.JR[0] && n <= DATA.JR[1] ? n - DATA.JR[0] + 1 : 0;
const jrLen = () => DATA.JR[1] - DATA.JR[0] + 1;
const X_ = n => X[n] || {};

// ---------- hulpjes ----------
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const num = n => Math.round(n).toLocaleString('nl-NL');
const Y = n => '¥' + num(n);
const E = n => '€' + num(n / RATE);
const E2 = n => '€' + (n / RATE).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ja = s => `<span lang="ja">${esc(s)}</span>`;
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const sum = (a, f) => a.reduce((s, x) => s + (f(x) || 0), 0);
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const svg = (p, s = 22, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 16, 3.2),
  chev: svg('<path d="M9 5l7 7-7 7"/>', 16, 2.4).replace('<svg', '<svg class="chev"'),
  back: svg('<path d="M15 4l-8 8 8 8"/>', 22, 2.4),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>', 18, 2.6),
  vandaag: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.7h17M8 2.8v4M16 2.8v4"/><circle cx="12" cy="15" r="1.9" fill="currentColor" stroke="none"/>', 24),
  reis: svg('<circle cx="6" cy="5.5" r="2.4"/><circle cx="18" cy="18.5" r="2.4"/><path d="M8.4 5.5H15a3.3 3.3 0 010 6.6H9a3.2 3.2 0 000 6.4h6.6"/>', 24),
  plekken: svg('<path d="M12 21.2s7-6.3 7-12a7 7 0 10-14 0c0 5.700 7 12 7 12z"/><circle cx="12" cy="9.200" r="2.500"/>', 24),
  hulp: svg('<path d="M4 6.500A2.500 2.500 0 016.500 4h11A2.500 2.500 0 0120 6.500v7a2.500 2.500 0 01-2.500 2.500H12l-4.500 4v-4h-1A2.500 2.500 0 014 13.500z"/><path d="M8 8.500h8M8 12h5"/>', 24),
  hotel: svg('<path d="M3.500 19V6M3.500 15.500h17V19M20.500 15.500v-2A3.500 3.500 0 0017 10h-6v5.500"/><circle cx="7.200" cy="11.500" r="1.700"/>', 20),
  tas: svg('<path d="M6 8.500h12l1 12H5z"/><path d="M9 8.500V7a3 3 0 016 0v1.500"/>', 22),
  toon: svg('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M7.500 10h9M7.500 14h5.500"/>', 22),
  kaart: svg('<path d="M9 4L3.500 6.500V20L9 17.500l6 2.500 5.500-2.500V4L15 6.500z"/><path d="M9 4v13.500M15 6.500V20"/>', 20),
  groep: svg('<circle cx="9" cy="8.500" r="3"/><path d="M3.500 19c0-3.200 2.300-5.200 5.500-5.200s5.500 2 5.500 5.200"/><path d="M15.500 6a2.700 2.700 0 010 5.200M17 14.200c2.200.5 3.500 2.300 3.500 4.800"/>', 22),
  spreek: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 010 6M18.200 6.500a8 8 0 010 11"/>', 22),
  uit: svg('<path d="M8 16L18 6M9.500 6H18v8.500"/>', 18, 2.2),
  vlucht: svg('<path d="M10.500 13.500L3 11l1.500-1.500 7 .5 4.500-4.500c1-1 2.700-1.500 3.500-.7s.3 2.500-.7 3.500L14.300 12.800l.5 7L13.300 21z"/>', 14, 2),
  zien: svg('<path d="M12 4l2.300 5 5.200.600-3.900 3.600 1.100 5.300L12 15.800l-4.700 2.700 1.100-5.300-3.900-3.600 5.200-.6z"/>', 14, 2.2),
};

// Sluitingsdagen: 'ma', '3e di', 'laatste zo' of 'JJJJ-MM-DD'
function closedOn(dicht, date) {
  return (dicht || []).some(code => {
    if (/^\d{4}-/.test(code)) { const [y, m, d] = code.split('-').map(Number); return +new Date(y, m - 1, d) === +date; }
    const p = code.split(' '), wd = WD[date.getDay()];
    if (p.length === 1) return wd === p[0];
    if (wd !== p[1]) return false;
    if (p[0] === 'laatste') return new Date(+date + 7 * 864e5).getMonth() !== date.getMonth();
    return Math.ceil(date.getDate() / 7) === parseInt(p[0], 10);
  });
}
// 3万2千 → 32000, 千五百 → 1500, 三万 → 30000
const KD = { '〇': 0, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 }, KM = { '十': 10, '百': 100, '千': 1000 };
function yenVal(str) {
  let total = 0, part = 0, n = 0;
  for (const ch of str) {
    if (ch in KD || /\d/.test(ch)) n = n * 10 + (ch in KD ? KD[ch] : +ch);
    else if (ch in KM) { part += (n || 1) * KM[ch]; n = 0; }
    else if (ch === '万') { total += ((part + n) || 1) * 1e4; part = 0; n = 0; }
  }
  return total + part + n;
}

// ---------- toestand ----------
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('japan.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('japan.' + k, JSON.stringify(v)); } catch { /* vol of geblokkeerd */ } } };
const S = { moment: store.get('moment', 'nu'), theme: store.get('theme', 'system'), offline: store.get('offline', false), ticks: store.get('ticks', {}) };
const SYNC = window.SYNC || { queue: [], tik() {}, stuur() {}, ververs() {} };
SYNC.magWeg = () => !S.offline;
if (!VB.MOMENT[S.moment]) S.moment = 'nu';                    // 'nu' is echt; de rest zijn voorbeelden
const TABS = [['vandaag', 'Vandaag'], ['reis', 'Reis'], ['plekken', 'Plekken'], ['hulp', 'Hulp']];
const fresh = () => ({ tab: 'vandaag', st: { vandaag: [], reis: [], plekken: [], hulp: [] }, modal: null });
let N = fresh();                                             // waar je bent; staat ook in de browsergeschiedenis
const U = { reis: 'dagen', plek: 'kaart', scope: { c: null, d: null }, log: 'alles', calc: { tool: 'geld', dir: 'y', v: '' } };
let ver = 0, visit = null, popKey = null;

// Het echte moment volgt de klok van de telefoon. Die staat vanzelf op de tijd van de plek waar je bent, ook onderweg.
const hhmm = (d, tz) => d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', ...(tz ? { timeZone: tz } : {}) });
function echtMoment() {
  const t = new Date(), d = Math.min(D.length + 1, Math.max(0, dagenTussen(D[0].date, t) + 1)), thuis = hhmm(t, 'Europe/Amsterdam');
  return { d, now: hhmm(t), home: thuis === hhmm(t) ? '' : thuis, label: 'Nu' };
}
const echt = () => S.moment === 'nu';
const M = () => echt() ? echtMoment() : VB.MOMENT[S.moment];
const now = () => M().d;                                     // dagnummer; 0 = ervoor, LAST+1 = erna
const onTrip = () => now() >= 1 && now() <= LAST;
const clock = () => !onTrip() ? (now() > LAST ? '99:99' : '00:00') : M().now;
const hotels = () => echt() ? HOTEL : VB.HOTEL;
const offline = () => S.offline || navigator.onLine === false;

// Afvinken: de basis komt uit de bestanden. In het echte moment gaat een tik via SYNC naar GitHub; tot die tijd geldt de
// wachtende tik. In een voorbeeld blijft alles op de telefoon.
const sleutel = k => echt() ? k : 'sim|' + k;
const ticked = (key, base) => (SYNC.queue.find(q => q.k === key) || {}).on ?? S.ticks[key] ?? !!base;
function plan(n) {
  return ((echt() ? PLAN : VB.PLAN)[n] || []).map((p, i) => {
    const key = echt() ? `plan|${D[n - 1].iso}|${p.regel}` : `${S.moment}|plan|${n}|${i}`;
    const past = n < now() || (n === now() && !!p.t && p.t < clock());
    return { ...p, n, key, name: p.x, group: p.s === '!', prop: p.s === '?', past, done: p.s !== '!' && p.s !== '?' && ticked(key, p.s === 'x' || (past && !echt())) };
  });
}
const checks = (list, id) => list.map((x, i) => ({ ...x, name: x.x, key: sleutel(`${id}|${x.x}`), done: ticked(sleutel(`${id}|${x.x}`), x.on), i }));
const logs = () => echt() ? LOG : VB.LOG.filter(l => l.d < now() || (l.d === now() && l.t <= clock()));
const wishDone = id => ticked(sleutel('wens|' + id), W[id].st === 'gedaan' || logs().some(l => l.w === id));
const tickBase = new Map();
const cardsFor = w => Object.entries(K).filter(([, k]) => k.wens === w);
const bring = n => {
  const p = plan(n).filter(i => !i.done), out = [...(X_(n).meenemen || [])];
  if (p.some(i => i.cash)) out.push('Contant geld');
  p.forEach(i => i.b && out.push('Boekingscode ' + i.b));
  return [...new Set(out)];
};
// 'voor 1 mei' < 'mei' < niets
const MND = ['jan', 'feb', 'mrt|maart', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const deadline = s => { if (!s) return 9999; const m = MND.findIndex(r => new RegExp('\\b(' + r + ')').test(s)); const d = /(\d+)\s/.exec(s); return m < 0 ? 9998 : m * 100 + (d ? +d[1] - (/voor/.test(s) ? 1 : 0) : 50); };

// ---------- navigatie ----------
const key = n => JSON.stringify(n);
const clone = n => JSON.parse(JSON.stringify(n));
function go(mut, replace) {
  const prev = key(N), next = clone(N); mut(next);
  if (key(next) === prev) return render();
  N = next;
  if (replace) history.replaceState({ n: N, prev: history.state?.prev }, '');
  else history.pushState({ n: N, prev }, '');
  render(replace ? '' : 'push');
}
let animBack = false;
function back() {
  const t = clone(N);
  if (t.modal) t.modal = null; else if (t.st[t.tab].length) t.st[t.tab].pop(); else return;
  if (history.state?.prev === key(t)) { animBack = true; history.back(); }
  else { N = t; history.replaceState({ n: N }, ''); render('pop'); }
}
addEventListener('popstate', e => { if (!e.state?.n) return; N = e.state.n; render(animBack ? 'pop' : ''); animBack = false; });
const push = (v, id) => go(n => { n.modal = null; n.st[n.tab].push({ v, id }); });
const modal = (m, o = {}) => go(n => { n.modal = { m, ...o }; }, N.modal && N.modal.m === m);

// ---------- onderdelen ----------
const sec = (t, act, label) => `<div class="sec"><h2>${t}</h2>${act ? `<button data-a="${act}">${label}</button>` : label ? `<span>${label}</span>` : ''}</div>`;
const dayBox = d => `<span class="day"><small>${WD[d.date.getDay()]}</small><b>${d.date.getDate()}</b></span>`;
const row = ({ a, href, lead = '', t, s = '', end = '', cls = '', chev = true }) => {
  const inner = `${lead}<span class="g"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${end ? `<span class="end">${end}</span>` : ''}`;
  if (href) return `<a class="row ${cls}" href="${esc(href)}" ${/^tel/.test(href) ? '' : 'target="_blank" rel="noopener"'}>${inner}${/^tel/.test(href) ? '' : `<span class="acc">${I.uit}</span>`}</a>`;
  return a ? `<button class="row ${cls}" data-a="${a}">${inner}${chev ? I.chev : ''}</button>` : `<div class="row ${cls}">${inner}</div>`;
};
const ic = i => `<span class="ic">${i}</span>`;
const list = rows => `<div class="list">${rows.join('')}</div>`;
const ck = it => { tickBase.set(it.key, it); return `<button class="ck ${popKey === it.key ? 'pop' : ''}" role="checkbox" aria-checked="${it.done}" aria-label="${esc(it.name)}" data-a="tick:${esc(it.key)}"><i>${I.check}</i></button>`; };

function planSub(it, linked) {
  const o = [];
  if (it.group) o.push('Met de groep');
  if (it.prop) o.push('Voorstel van Claude');
  if (it.b) o.push(`Boeking <span class="code">${esc(it.b)}</span>`);
  if (it.cash) o.push('Alleen contant');
  if (it.nt) o.push(esc(cap(it.nt)));
  if (linked) o.push(`<span class="${it.hero ? '' : 'acc'}">${esc(W[it.w].t)}</span>`);
  return o.length ? `<small>${o.join(' · ')}</small>` : '';
}
const mark = it => it.group ? `<span class="ck" title="Vaste groepstijd">${I.groep}</span>` : it.prop ? '<span class="ck q" title="Voorstel"><i>?</i></span>' : ck(it);
function planRow(it) {
  const wish = it.w && W[it.w], a = wish ? `wens:${it.w}` : it.group || it.prop ? '' : `tick:${esc(it.key)}`;
  const inner = `<span class="tm">${it.t || ''}</span><span class="g"><span>${esc(it.x)}</span>${planSub(it, wish)}</span>`;
  return `<div class="pl ${it.group ? 'group' : it.prop ? 'prop' : ''} ${it.done ? 'done' : ''}">${a ? `<button class="pb" data-a="${a}" ${wish ? '' : 'tabindex="-1"'}>${inner}</button>` : `<div class="pb">${inner}</div>`}${mark(it)}</div>`;
}
const checkRow = it => `<div class="pl ${it.done ? 'done' : ''}"><button class="pb" tabindex="-1" data-a="tick:${esc(it.key)}"><span class="g"><span>${esc(it.x)}</span>${it.dl ? `<small>${esc(cap(it.dl))}</small>` : ''}</span></button>${ck(it)}</div>`;
const planList = items => `<div class="list">${items.map(planRow).join('')}</div>`;
function hero(it, when) {
  it = { ...it, hero: 1 };
  const wish = it.w && W[it.w], body = `<p>${it.done ? 'Gedaan' : when}</p><span class="big">${it.t}</span><span>${esc(it.x)}</span>${planSub(it, wish)}`;
  return `<div class="hero ${it.done ? 'done' : ''}">${wish ? `<button class="g" data-a="wens:${it.w}">${body}</button>` : `<div class="g">${body}</div>`}${it.group ? `<span class="ck">${I.groep}</span>` : ck(it)}</div>`;
}
const inTime = t => { const m = mins(t) - mins(clock()); return m < 1 ? 'Nu' : m < 90 ? `Straks, over ${plural(m, 'minuut', 'minuten')}` : `Straks, over ${Math.floor(m / 60)} uur${m % 60 ? ' en ' + m % 60 + ' min' : ''}`; };
const travel = n => {
  const t = X_(n).transfer; if (!t) return '';
  const r = [['Vertrek', t.vertrek], ['Vervoer', t.met], ['Bagage', t.bagage], ['JR-pas', jrDay(n) && `dag ${jrDay(n)} van ${jrLen()}`]].filter(x => x[1]);
  return `${sec(`${esc(t.van)} → ${esc(t.naar)}`)}<dl class="kv">${r.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
};
const hotelName = c => cap(daysOf(c)[0].hotel || 'Hotel');
const hotelSub = c => hotels()[c] ? `${ja(hotels()[c].ja)}${hotels()[c].tel ? ` · <span style="white-space:nowrap">${esc(hotels()[c].tel)}</span>` : ''}` : 'Adres volgt';
const hotelBtn = c => hotels()[c] ? `<button class="btn" data-a="toon:hotel:${c}">${I.hotel}Naar het hotel</button>` : '';
const mapBtn = (n, label) => `<button class="btn" data-a="kaart:${day(n).c}:${n}">${I.kaart}${label}</button>`;
const bringRow = (n, label) => { const b = bring(n); return b.length ? row({ lead: ic(I.tas), t: label, s: esc(b.join(' · ')) }) : ''; };
const cardRows = n => [...new Set(plan(n).filter(i => i.w && !i.done && !wishDone(i.w)).map(i => i.w))].flatMap(cardsFor).map(([id, k]) => row({ a: `toon:k:${id}`, lead: ic(I.toon), t: esc(k.t), s: 'Laat zien in het Japans' }));
const logRow = l => `<div class="row">${l.foto ? `<img class="photo" loading="lazy" alt="" src="${esc(l.foto)}">` : ''}<span class="g"><b>${esc(l.x)}</b><small>${[l.t, esc(l.p), l.pay, l.tf ? 'tax-free' : '', l.r ? `<span aria-label="${l.r} van 5">${'★'.repeat(l.r)}</span>` : ''].filter(Boolean).join(' · ')}</small></span>${l.y ? `<span class="end"><b>${Y(l.y)}</b>${E(l.y)}</span>` : ''}</div>`;
const statusLine = () => voorbeeldLijn() + syncLijn();
const syncLijn = () => {
  const e = SYNC.fout, q = SYNC.queue.length;
  if (e) return `<button class="status bad" data-a="sync">${esc(e)}</button>`;
  if (!offline() || now() > LAST) return '';
  return `<button class="status" data-a="sync">Offline${q ? `, ${plural(q, 'vinkje wacht', 'vinkjes wachten')} op verbinding` : ', alles hieronder werkt gewoon'}</button>`;
};
const voorbeeldLijn = () => echt() ? '' : `<button class="status" data-a="moment:nu">Voorbeeld: ${esc(M().label.toLowerCase())}. Tik om terug te gaan naar nu.</button>`;

// ---------- Vandaag ----------
// Het programma met de groep, als het meer zegt dan de titel van de dag
const groepLijst = n => { const p = day(n).prog.filter(i => !/^optionele excursie/i.test(i)); return p.length > 1 ? sec('Met de groep') + `<ul class="dots">${p.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''; };
function vVandaag() {
  if (!now()) return vPre();
  if (now() > LAST) return vNa();
  const n = now(), d = day(n), t = X_(n).transfer, evening = clock() >= '20:00' && n < LAST;
  if (!visit) {
    const p = plan(n), h = evening ? null : p.find(i => i.t && i.t >= clock() && !i.prop && !i.done);
    visit = { hero: h && h.key, hide: new Set(p.filter(i => i.done || (i.group && i.past)).map(i => i.key)), open: false };
  }
  const head = title => `<p class="over">Dag ${n}, ${d.dt} ${M().home ? ` · thuis is het ${M().home}` : ''}</p><h1>${title}</h1>${statusLine()}`;
  return evening ? vAvond(n, head) : vDagdeel(n, d, t, head);
}
function vDagdeel(n, d, t, head) {
  const p = plan(n), h = p.find(i => i.key === visit.hero), hidden = p.filter(i => visit.hide.has(i.key)), rest = p.filter(i => i !== h && !visit.hide.has(i.key));
  const kit = [bringRow(n, 'Neem mee'), ...cardRows(n)].filter(Boolean);
  const tm = n < LAST && day(n + 1), first = tm && plan(n + 1).find(i => i.t && !i.prop);
  return head(t ? `Naar ${esc(t.naar)}` : `${esc(C[d.c].n)}${ja(C[d.c].ja)}`)
    + (h ? hero(h, inTime(h.t)) : '')
    + planList(rest)
    + (hidden.length ? `<button class="row" data-a="toggledone"><span class="g sub" style="margin:0">${plural(hidden.length, 'ding', 'dingen')} gedaan</span><span class="end acc">${visit.open ? 'Verberg' : 'Toon'}</span></button>${visit.open ? planList(hidden) : ''}` : '')
    + (!p.length && d.vrij ? '<p class="txt sub">Er staat nog niets op het plan. Vraag Claude om een voorstel.</p>' : '')
    + groepLijst(n)
    + (t ? travel(n) : '')
    + (kit.length ? sec('Bij de hand') + list(kit) : '')
    + (real(d.c) ? `<div class="btns">${hotelBtn(d.c)}${mapBtn(n, 'Op de kaart')}</div>` : '')
    + (tm ? sec('Morgen') + list([row({ a: `dag:${tm.n}`, lead: dayBox(tm), t: esc(tm.x), s: first ? `${first.t} ${esc(first.x)}` : '' })]) : '');
}
function vAvond(n, head) {
  const m = n + 1, d = day(m), t = X_(m).transfer, p = plan(m), h = p.find(i => i.t && !i.prop);
  const todo = X_(m).voorbereiden || [], today = plan(n), open = today.filter(i => !visit.hide.has(i.key) && !(i.prop && i.past)), terug = m === LAST ? checks(TERUG, 'terug') : [];
  const spent = sum(logs().filter(l => l.d === n), l => l.y), done = today.filter(i => i.done).length;
  return head(t ? `Morgen naar ${esc(t.naar)}` : `Morgen ${esc(d.x[0].toLowerCase() + d.x.slice(1))}`)
    + (h ? hero(h, `Morgenvroeg, ${d.dt}`).replace('Morgenvroeg', h.t < '11:00' ? 'Morgenvroeg' : 'Morgen') : '')
    + planList(p.filter(i => i !== h))
    + groepLijst(m)
    + (terug.length ? sec('Voor de terugreis', '', `${terug.filter(i => i.done).length} van ${terug.length}`) + `<div class="list">${terug.map(checkRow).join('')}</div>` : '')
    + (todo.length || bring(m).length ? sec(todo.length ? 'Vanavond regelen' : 'Voor morgen') + (todo.length ? `<ul class="dots">${todo.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + list([bringRow(m, 'Neem morgen mee')]) : '')
    + (t ? travel(m) : '')
    + (hotelBtn(day(n).c) ? `<div class="btns">${hotelBtn(day(n).c)}</div>` : '')
    + sec('Vandaag') + planList(open) + list([row({ a: `dag:${n}`, t: 'Wat je vandaag deed', s: [today.some(i => !i.group && !i.prop) ? `${done} van ${today.filter(i => !i.group && !i.prop).length} gedaan` : '', spent ? `${Y(spent)} uitgegeven` : ''].filter(Boolean).join(' · ') })]);
}
function vPre() {
  const all = checks(PREP, 'prep');
  if (!visit) visit = { show: all.filter(i => !i.done).sort((a, b) => deadline(a.dl) - deadline(b.dl)).slice(0, 4).map(i => i.key) };
  const done = all.filter(i => i.done).length;
  const props = Object.keys(PLAN).flatMap(n => plan(+n).filter(i => i.prop).map(i => [+n, row({ a: `dag:${n}`, lead: dayBox(day(n)), t: esc(i.x), s: 'Voorstel van Claude' })]));
  const exc = Object.keys(X).filter(n => X[n].excursie && (X[n].excursie.keuze || 'open') === 'open').map(n => [+n, row({ a: `dag:${n}`, lead: dayBox(day(n)), t: `Excursie naar ${esc(X[n].excursie.naam)}`, s: 'Ga je mee?' })]);
  const dec = [...props, ...exc].sort((a, b) => a[0] - b[0]);
  return `<h1>Nog ${dagenTot()} ${dagenTot() === 1 ? 'dag' : 'dagen'}</h1><p class="sub">Je vertrekt ${longDate(day(1)).toLowerCase()}</p>${statusLine()}
  <button class="sketch" data-a="tab:plekken" aria-label="Bekijk de route op de kaart">${sketch(375, 176)}</button>`
    + sec('Eerst regelen', 'voorbereiding', `Alles, ${done} van ${all.length}`)
    + `<div class="list">${all.filter(i => visit.show.includes(i.key)).sort((a, b) => deadline(a.dl) - deadline(b.dl)).map(checkRow).join('') || '<p class="txt sub">Alles is geregeld.</p>'}</div>`
    + (dec.length ? sec('Nog beslissen') + '<p class="sub" style="font-size:.88rem">Bespreek het met Claude, dan past hij het plan aan.</p>' + list(dec.map(x => x[1])) : '');
}
function vNa() {
  const L = logs(), ids = Object.keys(W), wd = ids.filter(wishDone), best = L.filter(l => l.r === 5), eat = L.filter(l => l.k === 'eten');
  return `<h1>Weer thuis</h1><p class="sub">${LAST} dagen, ${STEDEN.length} steden, ${plural(eat.length, 'gerecht', 'gerechten')}</p>${voorbeeldLijn()}<div class="sketch">${sketch(375, 176)}</div>`
    + (best.length ? sec('Het beste') + list(best.map(logRow)) : '')
    + sec('Terugkijken') + list([
      row({ a: 'uitgaven', t: 'Uitgegeven', end: `<b>${Y(sum(L, l => l.y))}</b>${E(sum(L, l => l.y))}` }),
      row({ a: 'logboek', t: 'Logboek per dag', end: plural(L.length, 'moment', 'momenten') }),
      row({ a: 'wensen', t: 'Wensen', end: `${wd.length} van ${ids.length} gedaan` })]);
}

// ---------- Reis ----------
const seg = (act, cur, opts) => `<div class="seg" role="group">${opts.map(([k, t]) => `<button data-a="${act}:${k}" aria-pressed="${cur === k}">${t}</button>`).join('')}</div>`;
const strip = (act, cur, opts) => `<div class="strip" role="group">${opts.map(([k, t]) => `<button data-a="${act}:${k}" aria-pressed="${cur === k}">${t}</button>`).join('')}</div>`;
function daySub(d) {
  const p = plan(d.n), past = d.n < now(), l = logs().filter(x => x.d === d.n), spent = sum(l, x => x.y);
  if (past) return [plural(l.length, 'ding vastgelegd', 'dingen vastgelegd'), spent && Y(spent)].filter(Boolean).join(' · ');
  const items = p.filter(i => !i.prop && !i.done).slice(0, 2).map(i => `${i.t} ${esc(i.x)}`), pr = p.find(i => i.prop && !i.past);
  if (!items.length && pr) items.push(`<span class="acc">Voorstel:</span> ${esc(pr.x)}`);
  if (!items.length && X_(d.n).excursie) items.push(`<span class="acc">Nog beslissen:</span> ${esc(X_(d.n).excursie.naam)}`);
  if (!items.length && spent) items.push(`${Y(spent)} uitgegeven`);
  return items.join('<br>');
}
const dayRow = d => row({ a: `dag:${d.n}`, lead: dayBox(d), t: esc(d.x), s: daySub(d), end: jrDay(d.n) ? 'JR-pas' : '', cls: d.n === now() ? 'now' : d.n < now() ? 'past' : '' });
function vReis() {
  if (U.reis === 'logboek') return vLogboek();
  let out = `<p class="sub" style="margin-top:14px">${esc(periode())}</p>`, cur = null, open = false;
  D.forEach(d => {
    if (d.c !== cur || !real(d.c)) {
      if (open) out += '</div>';
      out += real(d.c) ? `<button class="city" data-a="stad:${d.c}"><b>${esc(C[d.c].n)}</b>${ja(C[d.c].ja)}<span class="end">${nights(d.c)}</span>${I.chev}</button>`
        : `<div class="city"><b>${d.n === 1 ? 'Heenreis' : 'Terugreis'}</b></div>`;
      out += '<div class="list">'; open = true; cur = d.c;
    }
    out += dayRow(d);
  });
  return out + '</div>';
}
function vLogboek() {
  const L = logs(); if (!L.length) return `<p class="txt sub">Nog leeg. Vertel Claude onderweg wat je at, kocht of zag, dan staat het hier per dag.</p>`;
  const f = U.log, shown = L.filter(l => f === 'alles' || l.k === f), days = [...new Set(shown.map(l => l.d))].sort((a, b) => b - a), spent = sum(L, l => l.y);
  return list([row({ a: 'uitgaven', t: 'Uitgegeven', end: `<b>${Y(spent)}</b>${E(spent)}` })]).replace('class="list"', 'class="list" style="margin-top:8px"')
    + strip('log', f, [['alles', 'Alles'], ['eten', 'Gegeten'], ['gekocht', 'Gekocht'], ['bezocht', 'Bezocht'], ...(L.some(l => l.k === 'notitie') ? [['notitie', 'Notities']] : [])])
    + (days.map(n => sec(longDate(day(n)), `dag:${n}`, 'Bekijk dag') + list(shown.filter(l => l.d === n).sort((a, b) => a.t < b.t ? 1 : -1).map(logRow))).join('') || '<p class="txt sub">Niets in deze groep.</p>');
}
function vUitgaven() {
  const L = logs().filter(l => l.y), tot = sum(L, l => l.y), cash = sum(L.filter(l => l.pay === 'contant'), l => l.y), tf = L.filter(l => l.tf);
  const by = STEDEN.map(c => [c, sum(L.filter(l => day(l.d).c === c), l => l.y)]).filter(x => x[1]), max = Math.max(1, ...by.map(x => x[1]));
  if (!L.length) return '<h1>Uitgaven</h1><p class="txt sub">Nog geen uitgaven vastgelegd.</p>';
  return `<h1>Uitgaven</h1><p class="total">${Y(tot)}</p><p class="sub">${E(tot)} bij een koers van ¥${RATE} per euro</p>`
    + list([row({ t: 'Contant', end: `<b>${Y(cash)}</b>` }), row({ t: 'Kaart', end: `<b>${Y(tot - cash)}</b>` })])
    + sec('Per stad') + list(by.map(([c, v]) => `<button class="row" data-a="stad:${c}"><span class="g"><b>${esc(C[c].n)}</b><span class="bar" style="display:block"><i style="width:${v / max * 100}%"></i></span></span><span class="end"><b>${Y(v)}</b>${E(v)}</span></button>`))
    + sec('Per dag') + list([...new Set(L.map(l => l.d))].sort((a, b) => b - a).map(n => { const a = L.filter(l => l.d === n), v = sum(a, l => l.y); return row({ a: `dag:${n}`, lead: dayBox(day(n)), t: esc(day(n).x), s: plural(a.length, 'uitgave', 'uitgaven'), end: `<b>${Y(v)}</b>${E(v)}` }); }))
    + (tf.length ? sec('Tax-free gekocht') + list(tf.map(logRow)) : '');
}
const notesFor = c => Object.entries(SPIEK).filter(([, s]) => (s.steden || []).includes(c)).map(([id, s]) => row({ a: `spiek:${id}`, t: esc(s.t), s: esc(s.items[0]) }));
function vDag(n) {
  const d = day(n), x = X_(n), e = x.excursie, p = plan(n), l = logs().filter(i => i.d === n), spent = sum(l, i => i.y), kit = [n >= now() ? bringRow(n, 'Neem mee') : '', ...cardRows(n)].filter(Boolean), notes = notesFor(d.c);
  const keuze = e && { mee: 'Je gaat mee', niet: 'Je gaat niet mee' }[e.keuze];
  return `<p class="over">Dag ${n} van ${LAST}${n === now() ? ', vandaag' : ''}</p><h1>${longDate(d)}</h1><p class="sub">${esc(d.x)}${!x.transfer && jrDay(n) ? `<br>JR-pas dag ${jrDay(n)} van ${jrLen()}` : ''}</p>`
    + (e ? `<div class="box"><b>${keuze || 'Ga je mee'} naar ${esc(e.naam)}${keuze ? '' : '?'}</b><small>${e.prijs ? `Prijs ${esc(e.prijs)}. ` : ''}${e.beslis ? `Beslissen: ${esc(e.beslis)}.` : ''}</small></div>` : '')
    + groepLijst(n)
    + (p.length ? sec('Plan') + planList(p) : '')
    + (!p.length ? `<p class="txt sub">${d.vrij ? 'Je hebt deze dag vrij en er staat nog niets gepland.' : 'De groepstijden volgen nog.'}</p>` : '')
    + travel(n)
    + (n >= now() && x.voorbereiden ? sec('De avond ervoor') + `<ul class="dots">${x.voorbereiden.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '')
    + (kit.length ? sec('Bij de hand') + list(kit) : '')
    + (l.length ? sec('Vastgelegd', '', spent ? `${Y(spent)} · ${E(spent)}` : '') + list(l.map(logRow)) : '')
    + (real(d.c) ? sec('Overnachting') + list([row({ a: hotels()[d.c] && `toon:hotel:${d.c}`, lead: ic(I.hotel), t: esc(cap(d.hotel)), s: hotelSub(d.c) }), row({ a: `stad:${d.c}`, lead: ic(I.plekken), t: `Alles over ${esc(C[d.c].n)}` })]) : '')
    + (notes.length ? sec('Goed om te weten') + list(notes) : '')
    + `<div class="btns">${n > 1 ? `<button class="btn" data-a="dagnaar:${n - 1}">‹ ${day(n - 1).dt}</button>` : ''}${n < LAST ? `<button class="btn" data-a="dagnaar:${n + 1}">${day(n + 1).dt} ›</button>` : ''}</div>`;
}
const wishesIn = c => Object.keys(W).filter(id => (W[id].steden || []).includes(c));
const anywhere = () => Object.keys(W).filter(id => !(W[id].steden || []).length);
function wishRow(id, c) {
  const w = W[id], names = c ? w.pl.filter(p => p.c === c).map(p => p.n).join(', ') : (w.steden || []).map(s => C[s].n).join(', ');
  const when = w.dag ? day(w.dag).dt : w.st === 'idee' ? 'Nog een idee' : 'Nog geen dag', done = wishDone(id);
  return row({ a: `wens:${id}`, t: esc(w.t), s: [done ? '<span class="good">Gedaan</span>' : when, esc(names) || 'Kan overal'].join(' · '), cls: done ? 'past' : '' });
}
function vStad(c) {
  const notes = notesFor(c), w = wishesIn(c), a = anywhere(), spent = sum(logs().filter(l => day(l.d).c === c), l => l.y), sights = KAART.map((k, i) => ({ ...k, i })).filter(k => k.c === c);
  return `<h1>${esc(C[c].n)}${ja(C[c].ja)}</h1><p class="sub">${span(c)}, ${nights(c)}</p>
  <div class="btns">${hotelBtn(c)}<button class="btn" data-a="kaart:${c}">${I.kaart}Kaart</button></div>`
    + sec('Dagen') + list(daysOf(c).map(dayRow))
    + (w.length || sights.length ? sec('Te doen') + list([...w.map(id => wishRow(id, c)), ...sights.map(k => row({ a: `dag:${k.dag}`, t: esc(k.n), s: `Op het programma, ${day(k.dag).dt}` }))]) : `${sec('Te doen')}<p class="txt sub">Nog geen wensen voor ${esc(C[c].n)}.</p>`)
    + (a.length ? sec('Kan overal') + list(a.map(id => wishRow(id))) : '')
    + sec('Hotel') + list([row({ a: hotels()[c] && `toon:hotel:${c}`, lead: ic(I.hotel), t: esc(hotelName(c)), s: hotelSub(c) })])
    + (notes.length ? sec('Goed om te weten') + list(notes) : '')
    + (spent ? sec('Geld') + list([row({ a: 'uitgaven', t: `Uitgegeven in ${esc(C[c].n)}`, end: `<b>${Y(spent)}</b>${E(spent)}` })]) : '');
}

// ---------- Plekken: kaart en wensen ----------
const city1 = p => p.plaats && p.plaats !== C[p.c].n ? `${p.plaats}, bij ${C[p.c].n}` : C[p.c].n;
function openLine(p) {                                       // [tekst, kleur] voor vandaag, of de vaste tijden
  if (p.moment) return [p.moment, ''];                       // iets eenmaligs, zoals een optocht: geen openingstijden
  const n = now(), known = p.dicht !== undefined;
  if (onTrip() && day(n).c === p.c) {
    if (known && closedOn(p.dicht, day(n).date)) return ['Vandaag dicht', 'bad'];
    if (p.open) { const [a, b] = p.open.split('–'); return clock() < a ? [`Vandaag open vanaf ${a}`, 'good'] : clock() < b ? [`Vandaag open tot ${b}`, 'good'] : [`Vandaag dicht sinds ${b}`, 'bad']; }
    return known ? ['Vandaag open, tijden onbekend', 'good'] : ['Onbekend of het vandaag open is', 'warn'];
  }
  return p.open ? [`Open ${p.open.replace('–', ' tot ')}`, ''] : ['Openingstijden onbekend', ''];
}
function closedLine(p) {
  if (p.moment) return '';
  if (p.dicht === undefined) return 'Sluitingsdagen onbekend';
  const bad = daysOf(p.c).filter(d => closedOn(p.dicht, d.date));
  return bad.length ? `Dicht op ${bad.map(d => d.dt).join(' en ')}` : `Geen sluitingsdag terwijl je in ${C[p.c].n} bent`;
}
const clash = (w, p) => w.dag && day(w.dag).c === p.c && closedOn(p.dicht, day(w.dag).date);
const mapsQ = p => [p.n, p.plaats, p.c && C[p.c] ? C[p.c].n : '', 'Japan'].filter(Boolean).join(', ');
const appleUrl = p => p.ll && !p.approx ? `https://maps.apple.com/?ll=${p.ll}&q=${encodeURIComponent(p.n)}` : `https://maps.apple.com/?q=${encodeURIComponent(p.q || mapsQ(p))}`;
const googleUrl = p => `https://www.google.com/maps/search/?api=1&query=${p.exact ? p.ll.join('%2C') : encodeURIComponent(p.q || mapsQ(p))}`;

// Alles wat op de kaart kan, met een vast id
function pin(id) {
  const [type, a, b] = id.split(':');
  if (type === 'stad') return { id, type, c: a, n: C[a].n, ll: C[a].ll };
  if (type === 'hotel') { const h = hotels()[a] || {}; return { id, type, c: a, n: hotelName(a), ll: h.ll || C[a].ll, approx: !h.ll, exact: !!h.ll, q: h.addr && !/…|\(例\)|（例）/.test(h.addr) ? h.addr.replace(/\n/g, ' ') : `${C[a].n}, Japan` }; }
  if (type === 'wens') { const p = W[a].pl[+b]; return { ...p, id, type, w: a, i: +b, approx: !!p.llOngeveer }; }
  const k = KAART[+a]; return { ...k, id, type: k.soort === 'vliegveld' ? 'air' : 'zien' };
}
const ALLPINS = [...STEDEN.map(c => 'stad:' + c), ...STEDEN.map(c => 'hotel:' + c), ...Object.keys(W).flatMap(w => W[w].pl.map((_, i) => `wens:${w}:${i}`)), ...KAART.map((_, i) => 'zien:' + i)].map(pin);
function placesIn({ c, d }) {
  if (!c) return ALLPINS.filter(p => p.type !== 'stad');
  let out = ALLPINS.filter(p => p.type !== 'stad' && p.c === c);
  if (d) {
    const items = plan(d).filter(i => i.w), hit = p => {     // plekken die in de planregel genoemd zijn, anders alle plekken van die wens
      const mine = items.filter(i => i.w === p.w); if (!mine.length) return false;
      const named = q => q.n.split(/[\s,]+/).some(s => s.length > 4 && s !== q.plaats && s !== C[c].n && mine.some(i => i.x.includes(s)));
      return out.filter(q => q.w === p.w).some(named) ? named(p) : true;
    };
    out = out.filter(p => p.type === 'hotel' || (p.type === 'wens' ? hit(p) : p.dag === d)).concat(ALLPINS.filter(p => p.type === 'air' && p.dag === d));
  }
  return out;
}
const pinSub = p => p.type === 'stad' ? `${span(p.c)}, ${nights(p.c)}`
  : p.type === 'hotel' ? (p.approx && !offline() ? 'Locatie volgt, je ziet nu het midden van de stad' : hotelSub(p.c))
  : p.type === 'wens' ? `<span class="${openLine(p)[1]}">${openLine(p)[0]}</span>${p.approx ? ' · plek bij benadering' : ''}`
  : `Op het programma, ${day(p.dag).dt}`;
const pinIcon = { hotel: svg('<path d="M4 18V7M4 15h16v3M20 15v-1.500A3 3 0 0017 10.500h-6V15"/>', 16, 2.4), wens: I.zien, zien: svg('<path d="M4 9c3 1 13 1 16 0M6.500 9.500V20M17.500 9.500V20M6 13.500h12"/>', 16, 2.4), air: I.vlucht, stad: '' };
const placeRow = p => row({ a: p.ll ? `pin:${p.id}` : `plek:${p.w}:${p.i}`, lead: `<span class="ic acc">${pinIcon[p.type]}</span>`, t: esc(p.n), s: [p.type === 'wens' ? esc(W[p.w].t) : '', p.ll ? pinSub(p) : 'Nog niet op de kaart'].filter(Boolean).join(' · ') });

function plekkenTop() {
  const { c, d } = U.scope, ds = c ? daysOf(c) : [];
  return `<div class="maptop">${seg('plekseg', U.plek, [['kaart', 'Kaart'], ['wensen', 'Wensen']])}
  ${strip('scope', c || '', [['', 'Hele reis'], ...STEDEN.map(s => [s, esc(C[s].n)])])}
  ${U.plek === 'kaart' && ds.length > 1 ? strip('scoped', d || 0, [[0, 'Alle dagen'], ...ds.map(x => [x.n, x.dt.replace(/ [a-z]+$/, '')])]) : ''}</div>`;
}
function vWensen() {
  const { c } = U.scope, ids = c ? wishesIn(c) : Object.keys(W).filter(id => (W[id].steden || []).length).sort((a, b) => (W[a].dag || 99) - (W[b].dag || 99)), any = anywhere();
  return (ids.length ? list(ids.map(id => wishRow(id, c))) : `<p class="txt sub">Nog geen wensen voor ${esc(C[c].n)}.</p>`) + (any.length ? sec('Kan overal') + list(any.map(id => wishRow(id))) : '')
    + '<p class="note">Een wens erbij? Vertel het Claude.</p>';
}
function vWens(id) {
  const w = W[id], done = wishDone(id), l = logs().filter(x => x.w === id), cards = cardsFor(id), b = /(\d[\d.]*)/.exec(w.budget || '');
  const meta = [done ? '<span class="good">Gedaan</span>' : w.dag ? `${plan(w.dag).some(i => i.w === id && !i.prop) ? 'Gepland op' : 'Voorstel voor'} ${day(w.dag).dt}` : w.st === 'idee' ? 'Nog een idee' : 'Nog geen dag', w.budget ? `${esc(w.budget)}${b ? ` (${Y(+b[1].replace('.', '') * RATE)})` : ''}` : ''].filter(Boolean).join(' · ');
  const bad = w.pl.filter(p => clash(w, p));
  return `<h1>${esc(w.t)}</h1><p class="sub">${meta}${w.vb ? ' · voorbeeld' : ''}</p>`
    + (bad.length && !done ? `<div class="box"><b class="bad">${esc(bad.map(p => p.n).join(' en '))} ${bad.length > 1 ? 'zijn' : 'is'} dicht op ${day(w.dag).dt}</b><small>Vraag Claude om een andere dag.</small></div>` : '')
    + (l.length ? sec('Wat het werd') + list(l.map(logRow)) : '')
    + `<p class="txt">${esc(w.sum)}</p>${w.chk ? `<p class="note">Nagekeken op ${esc(w.chk)}</p>` : ''}`
    + (w.pl.length ? sec('Waar', w.pl.some(p => p.ll) ? `kaart:${(w.pl.find(p => p.ll && onTrip() && p.c === day(now()).c) || w.pl.find(p => p.ll)).c}` : '', w.pl.some(p => p.ll) ? 'Op de kaart' : '')
      + list(w.pl.map((p, i) => { const [t, cls] = openLine(p); return row({ a: `plek:${id}:${i}`, t: esc(p.n), s: `${esc(city1(p))}<br><span class="${cls}">${t}</span>${p.warn ? ' · <span class="warn">controleer de tijden</span>' : ''}` }); })) : '')
    + (cards.length ? sec('Laat zien') + list(cards.map(([k, v]) => row({ a: `toon:k:${k}`, lead: ic(I.toon), t: esc(v.t), s: ja(v.ja.replace(/\n/g, '')) }))) : '')
    + `<div class="btns">${wishBtn(id, done)}</div>`;
}
const wishBtn = (id, done) => { const k = sleutel('wens|' + id); tickBase.set(k, { key: k, name: W[id].t, done }); return `<button class="btn ${done ? '' : 'main'}" data-a="tick:${k}">${done ? 'Toch niet gedaan' : I.check + 'Gedaan'}</button>`; };

// ---------- Hulp ----------
function vHulp() {
  const c = onTrip() && real(day(now()).c) ? day(now()).c : STEDEN.find(s => hotels()[s]);
  const prep = checks(PREP, 'prep'), q = SYNC.queue.length;
  return `<h1>Hulp</h1><div class="btns" style="margin-top:14px">${NOOD.map(x => `<a class="btn sos" href="tel:${x.tel}"><b>${x.tel}</b><span>${esc(x.n)}</span></a>`).join('')}</div>`
    + (gids() ? `<div style="margin-top:8px">${list([belRij(gids())])}</div>` : '')
    + sec('Laat zien') + list([
      c && hotels()[c] ? row({ a: `toon:hotel:${c}`, t: 'Naar het hotel', s: `Voor de taxi in ${esc(C[c].n)}` }) : row({ a: 'praktisch', t: 'Naar het hotel', s: 'Adres volgt' }),
      ...Object.entries(K).map(([id, k]) => row({ a: `toon:k:${id}`, t: esc(k.t), s: ja(k.ja.replace(/\n/g, '')) }))])
    + sec('Zo zeg je het') + list([row({ a: 'zinnen', t: 'Zinnen met uitspraak', s: esc(ZIN.slice(0, 3).map(z => z[0]).join(', ')) })])
    + sec('Zo hoort het') + list(Object.entries(SPIEK).map(([id, s]) => row({ a: `spiek:${id}`, t: esc(s.t) })))
    + sec('Regelen') + list([
      row({ a: 'praktisch', t: 'Hotels en contacten', s: 'En wat je doet zonder telefoon' }),
      row({ a: 'voorbereiding', t: 'Checklists', s: `Voor vertrek ${prep.filter(i => i.done).length} van ${prep.length}, en de terugreis` }),
      row({ a: 'sync', t: 'Synchronisatie', s: q ? plural(q, 'vinkje wacht', 'vinkjes wachten') : 'Alles is bijgewerkt' }),
      row({ a: 'proto', t: 'Weergave en voorbeelden', s: `${{ system: 'Volgt de iPhone', light: 'Licht', dark: 'Donker' }[S.theme]}${echt() ? '' : ', voorbeeld: ' + esc(M().label.toLowerCase())}` })]);
}
const vZinnen = () => `<h1>Zinnen</h1><p class="sub">Tik op een zin om hem groot te laten zien.</p>` + list(ZIN.map((z, i) => `<div class="pl"><button class="pb" data-a="toon:z:${i}"><span class="g"><b>${esc(z[0])}</b><small style="font-size:1.06rem;color:var(--ink);margin-top:4px">${ja(z[1])}</small><small>${esc(z[2])}</small></span></button><button class="ck acc" data-a="zeg:${i}" aria-label="Spreek uit: ${esc(z[0])}">${I.spreek}</button></div>`)) + '<p class="note">De iPhone spreekt de zin uit met zijn eigen Japanse stem.</p>';
const vSpiek = id => `<h1>${esc(SPIEK[id].t)}</h1>${SPIEK[id].steden ? `<p class="sub">Voor ${esc(SPIEK[id].steden.map(c => C[c].n).join(', '))}</p>` : ''}<ol class="steps">${SPIEK[id].items.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
const vPraktisch = () => `<h1>Hotels en contacten</h1>` + sec('Hotels') + list(STEDEN.map(c => row({ a: hotels()[c] && `toon:hotel:${c}`, lead: dayBox(daysOf(c)[0]), t: esc(hotelName(c)), s: `${esc(C[c].n)} · ${hotelSub(c)}` })))
  + sec('Contacten') + list([...NOOD.map(x => row({ href: 'tel:' + x.tel, t: esc(x.n), end: `<b>${x.tel}</b>` })), ...CONTACT.map(belRij)])
  + sec('Telefoon kwijt of leeg') + '<p class="txt">Laat Claude voor vertrek een noodblad maken en bewaar de print bij je paspoort: hotels in het Japans, de reisleider, je verzekeraar en de ambassade.</p>'
  + (K.kwijt ? list([row({ a: 'toon:k:kwijt', lead: ic(I.toon), t: esc(K.kwijt.t), s: 'Laat zien in het Japans' })]) : '');
function vVoorbereiding() {
  const a = checks(PREP, 'prep').sort((x, y) => deadline(x.dl) - deadline(y.dl)), t = checks(TERUG, 'terug');
  return `<h1>Checklists</h1>` + sec('Voor vertrek', '', `${a.filter(i => i.done).length} van ${a.length}`) + `<div class="list">${a.map(checkRow).join('')}</div>`
    + sec('Terugreis', '', `${t.filter(i => i.done).length} van ${t.length}`) + `<div class="list">${t.map(checkRow).join('')}</div>`;
}
function vSync() {
  const o = offline(), q = SYNC.queue;
  return `<h1>Synchronisatie</h1><p class="sub">${o ? 'Geen verbinding. Alles wat je ziet staat op je telefoon.' : SYNC.bezig ? 'Bezig met versturen' : 'Verbonden'}</p>` + list([
    row({ t: 'Laatst bijgewerkt', end: esc(SYNC.laatst || 'nog niet') }),
    row({ t: 'Toegang tot GitHub', end: SYNC.token ? `geldig tot ${esc(SYNC.token)}` : 'einddatum onbekend' }),
    row({ t: 'Laatste fout', end: esc(SYNC.fout || 'geen') }),
    ...(SYNC.stuk?.length ? [row({ t: 'Niet te lezen', s: esc(SYNC.stuk.join(', ')) + '. Vraag Claude om het te herstellen.' })] : [])])
    + sec('Nog te versturen', '', q.length || '') + (q.length ? list(q.map(q => row({ t: esc(q.x), s: q.on ? 'Afgevinkt' : 'Vinkje weggehaald' }))) : '<p class="txt sub">Niets, je vinkjes staan op GitHub en Claude kan ze zien.</p>')
    + (echt() ? '' : '<p class="note">Je bekijkt een voorbeeld. Vinkjes die je daarin zet, blijven op deze telefoon.</p>')
    + `<div class="btns"><button class="btn" data-a="nubij" ${o ? 'disabled style="opacity:.5"' : ''}>${o ? 'Bijwerken kan als je weer verbinding hebt' : 'Nu bijwerken'}</button>${window.tokenScherm ? '<button class="btn" data-a="token">Ander token</button>' : ''}</div>`;
}

// ---------- routeschets: werkt zonder verbinding ----------
const airports = KAART.filter(k => k.soort === 'vliegveld').sort((a, b) => a.dag - b.dag);
function routeLL() {
  const pts = STEDEN.map(c => ({ dag: daysOf(c)[0].n, ll: C[c].ll }));
  airports.forEach(a => pts.push({ dag: a.dag + (a.dag < LAST / 2 ? -.5 : .5), ll: a.ll }));
  return pts.sort((a, b) => a.dag - b.dag).map(p => p.ll);
}
// Zet elk label aan de eerste kant waar het niets raakt
function labelSides(pts, line = [], font = 7.2, avoid = []) {
  const boxes = pts.map(p => [p.x - 9, p.y - 9, p.x + 9, p.y + 9]).concat(avoid.map(p => [p.x - 13, p.y - 13, p.x + 13, p.y + 13]));
  line.slice(1).forEach((b, i) => { const a = line[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8); for (let j = 1; j < n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n; boxes.push([x, y, x, y, .2]); } });
  return pts.map((p, i) => {
    const w = p.n.length * font + 4, opt = { r: [p.x + 10, p.y - 8, p.x + 10 + w, p.y + 8], b: [p.x - w / 2, p.y + 9, p.x + w / 2, p.y + 25], t: [p.x - w / 2, p.y - 25, p.x + w / 2, p.y - 9], l: [p.x - 10 - w, p.y - 8, p.x - 10, p.y + 8] };
    let best = 'r', cost = 1e9;
    for (const s in opt) { const o = opt[s], hit = sum(boxes, (b) => b !== boxes[i] && o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1] ? b[4] || 1 : 0) + (o[0] < 4 || o[2] > p.W - 4 ? 3 : 0); if (hit < cost) { cost = hit; best = s; } }
    boxes.push(opt[best]); return best;
  });
}
function sketch(w, h, active) {
  const r = routeLL(), k = Math.cos(35 * Math.PI / 180), xs = r.map(p => p[1] * k), ys = r.map(p => p[0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), z = Math.min((w - 84) / (x1 - x0), (h - 70) / (y1 - y0));
  const px = ([lat, lng]) => [w / 2 + (lng * k - (x0 + x1) / 2) * z, h / 2 - (lat - (y0 + y1) / 2) * z], f = p => px(p).map(v => v.toFixed(1)).join(' ');
  const land = (window.JAPAN_KUST || '').split('|').filter(Boolean).map(s => { const a = s.split(' '), o = []; for (let i = 0; i < a.length; i += 2) o.push(f([a[i + 1] / 100, a[i] / 100])); return 'M' + o.join('L') + 'Z'; }).join('');
  const pts = STEDEN.map(c => { const [x, y] = px(C[c].ll); return { x, y, n: C[c].n, c, W: w }; }), side = labelSides(pts, r.map(px));
  const at = { r: [11, 4, 'start'], l: [-11, 4, 'end'], t: [0, -12, 'middle'], b: [0, 21, 'middle'] };
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Route: ${esc(pts.map(p => p.n).join(', '))}"><path d="${land}" fill="var(--land)"/><path d="M${r.map(f).join('L')}" fill="none" stroke="var(--accent)" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.c === active ? 8 : 5}" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/><text x="${(p.x + at[side[i]][0]).toFixed(1)}" y="${(p.y + at[side[i]][1]).toFixed(1)}" text-anchor="${at[side[i]][2]}" stroke="var(--bg)" stroke-width="3" paint-order="stroke">${esc(p.n)}</text>`).join('')}</svg>`;
}

// ---------- kaart (MapLibre), pas geladen als je hem opent ----------
const mapEl = Object.assign(document.createElement('div'), { className: 'map' });
const G = { gl: null, map: null, style: null, state: 'idle', markers: [], fit: '', err: '' };
const styleUrl = () => `https://tiles.openfreemap.org/styles/${document.documentElement.hasAttribute('data-dark') ? 'dark' : 'liberty'}`;
async function mapStyle(url) {
  const st = await (await fetch(url, { signal: AbortSignal.timeout(12000) })).json(), dark = /dark$/.test(url);
  const latin = ['coalesce', ['get', 'name:nl'], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];
  for (const l of st.layers) if (l.type === 'symbol' && l.layout?.['text-field'] && /name/.test(JSON.stringify(l.layout['text-field']))) l.layout['text-field'] = latin;
  const weg = v => ['interpolate', ['linear'], ['zoom'], 8.4, v, 10, 0];   // de route is een schets, geen straat
  const at = st.layers.reduce((n, l, i) => l.type === 'symbol' ? n : i + 1, 0);
  st.sources.route = { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: routeLL().map(([a, b]) => [b, a]) } } };
  const cas = { id: 'route-rand', type: 'line', source: 'route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': dark ? '#101216' : '#ffffff', 'line-width': 6, 'line-opacity': weg(.8) } };
  st.layers.splice(at, 0, cas, { ...cas, id: 'route', paint: { 'line-color': dark ? '#a5bdff' : '#24479a', 'line-width': 2.5, 'line-opacity': weg(1) } });
  // rustige zee, en in het overzicht alleen onze eigen stadsnamen
  for (const l of st.layers) { if (l.id === 'water') l.paint = { ...l.paint, 'fill-color': dark ? '#22374d' : '#bcd4e6' }; if (l.type === 'symbol' && /city/.test(l.id)) l.minzoom = 8.4; }
  return st;
}
const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
function fail(why) { G.state = 'fail'; G.err = why; if (G.map) { try { G.map.remove(); } catch { /* al weg */ } G.map = null; } G.markers = []; ver++; render(); }
async function openMap() {
  if (G.state === 'busy' || G.state === 'fail') return;
  if (G.map) { syncMap(); return; }
  if (!webgl()) return fail('Deze telefoon kan de kaart nu niet tekenen.');
  G.state = 'busy'; G.ok = false;
  try {
    if (!document.getElementById('mapcss')) document.head.append(Object.assign(document.createElement('link'), { id: 'mapcss', rel: 'stylesheet', href: BASE + 'vendor/maplibre/maplibre-gl.css' }));
    const url = styleUrl();
    const [gl, style] = await Promise.all([G.gl || import(BASE + 'vendor/maplibre/maplibre-gl.mjs'), mapStyle(url)]);
    G.gl = gl; G.style = url;
    const map = G.map = new gl.Map({ container: mapEl, style, bounds: bounds(pinsNow()), fitBoundsOptions: pad(), attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0,
      locale: { 'GeolocateControl.FindMyLocation': 'Waar ben ik', 'GeolocateControl.LocationNotAvailable': 'Locatie niet beschikbaar' } });
    map.touchZoomRotate.disableRotation();
    map.addControl(new gl.AttributionControl({ compact: false }), 'top-left');
    map.addControl(new gl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }), 'bottom-right');
    map.on('zoomend', drawPins);
    map.on('click', e => { if (!e.originalEvent.target.closest('.pin') && N.modal?.m === 'pin') back(); });
    const timer = setTimeout(() => { if (!map.loaded() && !G.ok) fail('De kaart laadt niet.'); }, 20000);
    map.once('load', () => { G.ok = true; clearTimeout(timer); });
    G.fit = JSON.stringify(U.scope); G.state = 'ok'; ver++; render();
  } catch (e) { console.warn('kaart', e); fail(offline() ? '' : 'De kaart laadt niet.'); }
}
const pad = () => ({ padding: { top: 54, left: 48, right: 48, bottom: 130 }, maxZoom: 14 });
const pinsNow = () => U.scope.c ? placesIn(U.scope).filter(p => p.ll) : ALLPINS.filter(p => p.type === 'stad' || p.type === 'air');
function bounds(ps) {
  const la = ps.map(p => p.ll[0]), ln = ps.map(p => p.ll[1]);
  return [[Math.min(...ln), Math.min(...la)], [Math.max(...ln), Math.max(...la)]];
}
function syncMap() {
  const m = G.map; m.resize();
  const url = styleUrl(); if (url !== G.style) { G.style = url; mapStyle(url).then(s => { if (G.map === m && G.style === url) m.setStyle(s, { diff: false }); }).catch(() => {}); }
  const s = JSON.stringify(U.scope), quick = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (s !== G.fit) { G.fit = s; m.fitBounds(bounds(pinsNow()), { ...pad(), duration: quick ? 0 : 700 }); }
  const sel = N.modal?.m === 'pin' && N.modal.ids.length === 1 && pin(N.modal.ids[0]);
  if (sel && G.sel !== sel.id) m.easeTo({ center: [sel.ll[1], sel.ll[0]], offset: [0, -70], zoom: sel.type === 'stad' || sel.type === 'air' ? m.getZoom() : Math.max(m.getZoom(), 11), duration: quick ? 0 : 450 });
  G.sel = sel && sel.id;
  drawPins();
}
function drawPins() {
  const m = G.map; if (!m) return;
  const overview = !U.scope.c && m.getZoom() < 8.4;
  const ps = overview ? pinsNow().filter(p => p.type === 'stad' || m.getZoom() > 6.8) : U.scope.c ? pinsNow() : ALLPINS.filter(p => p.ll && p.type !== 'stad');
  const at = ps.map(p => ({ ...m.project([p.ll[1], p.ll[0]]), p })), groups = [];
  for (const a of at) {                                      // wat elkaar raakt, wordt één pin met een aantal
    const g = overview ? null : groups.find(g => Math.hypot(g.x - a.x, g.y - a.y) < 26);
    if (g) g.ps.push(a.p); else groups.push({ x: a.x, y: a.y, ps: [a.p] });
  }
  const st = groups.filter(g => g.ps[0].type === 'stad').map(g => ({ x: g.x, y: g.y, n: g.ps[0].n, W: mapEl.clientWidth, g })), side = labelSides(st, routeLL().map(([a, b]) => { const q = m.project([b, a]); return [q.x, q.y]; }), 7.8, groups.filter(g => g.ps[0].type === 'air'));
  st.forEach((s, i) => { s.g.side = side[i]; });
  G.markers.forEach(x => x.remove());
  const selIds = N.modal?.m === 'pin' ? N.modal.ids : [];
  G.markers = groups.map(g => {
    const p = g.ps.find(q => selIds.includes(q.id)) || g.ps.find(q => q.type === 'wens') || g.ps[0], many = g.ps.length > 1, b = document.createElement('button');
    b.className = `pin ${p.type} ${p.approx && !many ? 'approx' : ''} ${g.ps.some(q => selIds.includes(q.id)) ? 'sel' : ''}`;
    b.dataset.a = 'pinhit'; b.dataset.ids = g.ps.map(q => q.id).join(' ');
    b.setAttribute('aria-label', many ? `${g.ps.length} plekken` : p.n);
    b.innerHTML = `<i>${many ? g.ps.length : pinIcon[p.type]}</i>${g.side ? `<em class="${g.side}">${esc(p.n)}</em>` : ''}`;
    return new G.gl.Marker({ element: b }).setLngLat([p.ll[1], p.ll[0]]).addTo(m);
  });
}
function hitPins(ids) {
  const ps = ids.map(pin);
  const far = ps.length > 1 && ps.some(p => Math.hypot(p.ll[0] - ps[0].ll[0], p.ll[1] - ps[0].ll[1]) > .0008) && G.map.getZoom() < 16;
  if (far) G.map.fitBounds(bounds(ps), { padding: { top: 90, left: 70, right: 70, bottom: 190 }, maxZoom: 17, duration: 500 });
  else modal('pin', { ids });
}
function plekkenBody() {
  if (U.plek === 'wensen') return `<div class="scroll">${vWensen()}</div>`;
  const { c } = U.scope, ps = placesIn(U.scope);
  if (offline() || G.state === 'fail') {
    return `<div class="scroll"><div class="sketch">${sketch(375, 176, c)}</div><p class="sub">${offline() ? 'Zonder verbinding is er geen stratenkaart. Dit zijn je plekken.' : esc(G.err) + ' Dit zijn je plekken.'}</p>
    ${G.state === 'fail' && !offline() ? '<div class="btns" style="margin-top:10px"><button class="btn" data-a="kaartopnieuw">Probeer opnieuw</button></div>' : ''}
    ${(c ? [c] : STEDEN).map(s => { const a = c ? ps : ps.filter(p => p.c === s); return (c ? '' : sec(esc(C[s].n))) + list(a.map(p => placeRow(p))); }).join('')}</div>`;
  }
  return `<div class="mapslot"><div class="wait">${G.map ? '' : 'Kaart laden'}</div></div>${c ? `<button class="count" data-a="lijst">${plural(ps.filter(p => p.type !== 'hotel').length, 'plek', 'plekken')} ${I.chev}</button>` : ''}`;
}

// ---------- vellen ----------
const sheetTop = t => `<div class="top">${t}<button class="x" data-a="sluit" aria-label="Sluit">${I.x}</button></div>`;
const sheet = (t, body) => `<div class="scrim" data-a="sluit"></div><div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${sheetTop(t)}<div class="body">${body}</div></div>`;
function pinCard(ids) {
  if (ids.length > 1) return `<div class="card" role="dialog" aria-label="Plekken hier"><div class="top"><div class="g"><h2>${ids.length} plekken op dit punt</h2></div><button class="x" data-a="sluit" aria-label="Sluit">${I.x}</button></div>${list(ids.map(pin).map(placeRow))}</div>`;
  const p = pin(ids[0]);
  const b = [];
  if (p.type === 'stad') b.push(`<button class="btn main" data-a="stad:${p.c}">Alles over ${esc(p.n)}</button>`, `<button class="btn" data-a="scope:${p.c}">Zoom in</button>`);
  else {
    b.push(p.type === 'wens' ? `<button class="btn main" data-a="wens:${p.w}">Bekijk</button>` : p.type === 'hotel' ? (hotels()[p.c] ? `<button class="btn main" data-a="toon:hotel:${p.c}">Toon adres</button>` : `<button class="btn main" data-a="stad:${p.c}">Bekijk</button>`) : `<button class="btn main" data-a="dag:${p.dag}">Bekijk dag</button>`,
      `<a class="btn" target="_blank" rel="noopener" href="${esc(appleUrl(p))}">Kaarten</a>`, `<a class="btn" target="_blank" rel="noopener" href="${esc(googleUrl(p))}">Google</a>`);
  }
  return `<div class="card" role="dialog" aria-label="${esc(p.n)}"><div class="top"><div class="g"><h2>${esc(p.n)}</h2><p>${p.type === 'wens' ? esc(W[p.w].t) + '<br>' : ''}${pinSub(p)}</p></div><button class="x" data-a="sluit" aria-label="Sluit">${I.x}</button></div><div class="btns">${b.join('')}</div></div>`;
}
function placeSheet(w, i) {
  const p = pin(`wens:${w}:${i}`), [t, cls] = openLine(p);
  return sheet(`<h2>${esc(p.n)}</h2>`, `<p class="sub" style="margin:0">${p.ja ? ja(p.ja) + '<br>' : ''}${esc(p.addr || city1(p))}</p>
  <p class="txt"><b class="${cls}">${esc(t)}</b>${closedLine(p) && '<br>' + closedLine(p)}${p.contant ? '<br>Alleen contant' : ''}${p.tel ? `<br>${esc(p.tel)}` : ''}</p>
  ${clash(W[w], p) ? `<p class="txt bad">Let op: je bent er op ${day(W[w].dag).dt}, en dan is het dicht.</p>` : ''}${p.warn ? `<p class="txt warn">${esc(p.warn)}</p>` : ''}
  <div class="btns" style="margin-bottom:8px"><button class="btn main" data-a="toon:p:${w}:${i}">${I.toon}Toon in het Japans</button></div>
  ${list([p.ll ? row({ a: `kaartpin:${p.id}`, t: 'Bekijk op de kaart', s: p.approx ? 'Plek bij benadering' : '' }) : '', row({ href: appleUrl(p), t: 'Open in Kaarten' }), row({ href: googleUrl(p), t: 'Open in Google Maps' })])}`);
}
function calcOut() {
  const c = U.calc, y = c.dir === 'y', v = yenVal(c.v), yen = y ? v : v * RATE;
  if (!c.v) {
    const refs = y ? [500, 1000, 3000, 5000, 10000, 30000] : [5, 10, 20, 50, 100, 250];
    return `<div class="ref">${refs.map(r => `<button data-a="ref:${r}">${y ? Y(r) : '€' + r}<span>${y ? E2(r) : Y(r * RATE)}</span></button>`).join('')}</div>`;
  }
  const kanji = /[^\d]/.test(c.v), ex = Math.round(yen / 1.1), ok = ex >= TAXFREE.drempel;
  return `<div class="in">${kanji ? ja(c.v + '円') : y ? Y(v) : '€' + num(v)}</div><div class="out">${kanji ? Y(v) + ' is ' : ''}${y ? E2(v) : Y(yen)}</div>
  ${y && v ? `<p class="${ok ? 'good' : ''}">${ok ? `Tax-free kan: zonder btw ${Y(ex)}, scheelt ${Y(yen - ex)}` : `Tax-free kan vanaf ${Y(TAXFREE.drempel)} zonder btw, nog ${Y(TAXFREE.drempel - ex)} erbij`}</p>` : ''}`;
}
function vCalc() {
  const c = U.calc, y = c.dir === 'y', top = seg('tool', c.tool, [['geld', 'Geld'], ['maten', 'Maten']]);
  if (c.tool === 'maten') return sheet(top, `<h2 style="font-size:1.06rem;margin-top:18px">Schoenen</h2><p class="sub" style="font-size:.88rem">EU-maat, en eronder de Japanse maat in cm</p><div class="size">${SCHOEN.map(([a, b]) => `<div class="${a === DATA.MIJN?.schoen ? 'me' : ''}"><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    <h2 style="font-size:1.06rem;margin-top:18px">Kleding</h2><p class="sub" style="font-size:.88rem">Jouw maat thuis, en eronder wat je in Japan pakt</p><div class="size">${KLEDING.map(([a, b]) => `<div class="${a === DATA.MIJN?.kleding ? 'me' : ''}"><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    <p class="note">${DATA.MIJN ? 'De gemarkeerde maten zijn die van jou.' : 'Geef je maten door aan Claude, dan staan ze hier gemarkeerd.'} Merken verschillen, dus pas altijd even.</p>`);
  const k = (d, j) => `<button data-a="toets:${d}">${d}${y && j ? `<small lang="ja">${j}</small>` : ''}</button>`, u = (j, n) => `<button class="k" data-a="toets:${j}" ${y ? '' : 'disabled'}><span lang="ja">${j}</span><small>${n}</small></button>`;
  return sheet(top, `<div class="sec" style="margin:12px 0 -8px"><span>${y ? 'Yen naar euro' : 'Euro naar yen'}</span><button data-a="draai">${y ? 'Euro naar yen' : 'Yen naar euro'}</button></div><div class="calc" id="calcout" aria-live="polite">${calcOut()}</div>
  <div class="keys">${k(1, '一')}${k(2, '二')}${k(3, '三')}${u('万', '10.000')}${k(4, '四')}${k(5, '五')}${k(6, '六')}${u('千', '1.000')}${k(7, '七')}${k(8, '八')}${k(9, '九')}${u('百', '100')}${k('000')}${k(0, '〇')}<button data-a="toets:⌫" aria-label="Wis laatste" style="display:grid;place-items:center">${svg('<path d="M9 5.500h11v13H9L3.500 12z"/><path d="M12 9.500l5 5M17 9.500l-5 5"/>', 26)}</button>${u('十', '10')}</div>
  <p class="note">Koers ¥${RATE} per euro, van ${esc(KOERS)}. Btw betaal je in de winkel en vraag je bij vertrek terug.</p>`);
}
const protoBody = () => `<p class="sub">Bekijk hoe de app er tijdens de reis uitziet. De plannen, tijden en uitgaven in een voorbeeld zijn verzonnen.</p>${list([['nu', { label: 'Nu, met je eigen gegevens' }], ...Object.entries(VB.MOMENT)].map(([k, m]) => row({ a: `moment:${k}`, t: esc(m.label), end: S.moment === k ? `<span class="acc">${I.check}</span>` : ' ', chev: false })))}
  ${seg('thema', S.theme, [['system', 'Systeem'], ['light', 'Licht'], ['dark', 'Donker']])}${seg('net', S.offline ? 'uit' : 'aan', [['aan', 'Online'], ['uit', 'Offline']])}
  <div class="btns"><button class="btn" data-a="wis">Wis de proefvinkjes</button></div>`;
function vToon({ k, id, i }) {
  let big = '', nl = '', small = '', lead = '', extra = '';
  if (k === 'k') { const x = K[id]; big = x.ja; nl = x.nl; small = x.telnl; extra = (x.uitleg ? `<span class="adr" lang="ja">${esc(x.uitleg)}</span>` : '') + (x.tel ? `<span class="tel">${esc(x.tel)}</span>` : ''); }
  if (k === 'z') { const z = ZIN[id]; big = z[1]; nl = z[0]; small = z[2]; }
  if (k === 'p') { const p = W[id].pl[i]; lead = 'ここへ行きたいです。'; big = p.ja || p.n; extra = p.addr ? `<span class="adr" lang="ja">${esc(p.addr)}</span>` : ''; nl = 'Ik wil hierheen.'; small = p.ja ? `${p.n}, ${city1(p)}` : `${city1(p)}. De Japanse naam is nog niet bekend.`; }
  if (k === 'hotel') { const h = hotels()[id]; lead = 'この住所までお願いします。'; big = h.ja; extra = `<span class="adr" lang="ja">${esc(h.addr)}</span>${h.tel ? `<span class="tel">${esc(h.tel)}</span>` : ''}`; nl = 'Naar dit adres, alstublieft.'; small = `${hotelName(id)}, ${C[id].n}`; }
  const lines = big.split('\n'), em = Math.max(...lines.map(l => [...l].reduce((s, c) => s + (c.charCodeAt(0) < 0x2000 ? .6 : 1), 0))), w = document.getElementById('app').clientWidth - 44;
  const size = Math.max(30, Math.min(68, Math.floor(w / em), Math.floor(470 / (lines.length * 1.38))));
  return `<button class="toon" data-a="sluit"><span class="mid">${lead ? `<span class="lead" lang="ja">${lead}</span>` : ''}<span lang="ja" class="${lines.length > 1 ? 'vast' : ''}" style="font-size:${size}px">${esc(big)}</span>${extra}</span><span class="nl">${esc(nl)}${small ? `<span>${esc(small)}</span>` : ''}<span>Tik ergens om te sluiten</span></span></button>`;
}

// ---------- tekenen ----------
const app = document.getElementById('app');
app.innerHTML = '<main id="layers"></main><div class="fade"></div><div class="tabs"></div><div id="modal"></div>';
const $ = s => app.querySelector(s), layers = $('#layers'), modalEl = $('#modal');
const live = [];                                             // [{key, tab, el, ver}]: schermen blijven staan, dus ook hun scrollstand
const VIEW = { dag: vDag, stad: vStad, wens: vWens, spiek: vSpiek, zinnen: vZinnen, praktisch: vPraktisch, voorbereiding: vVoorbereiding, sync: vSync, uitgaven: vUitgaven };
const TITLE = e => ({ dag: () => day(e.id).dt, stad: () => C[e.id].n, wens: () => 'Wens', spiek: () => 'Terug', uitgaven: () => 'Uitgaven' }[e.v] || (() => 'Terug'))();
const ROOT = { vandaag: vVandaag, reis: vReis, hulp: vHulp };

function fill(L, e, i) {
  const old = L.el.querySelector('.scroll'), y = old ? old.scrollTop : 0, sx = [...L.el.querySelectorAll('.strip')].map(s => s.scrollLeft);
  const foc = L.el.contains(document.activeElement) && document.activeElement.dataset.a;
  if (e) {
    const st = N.st[L.tab], label = i > 1 ? TITLE(st[i - 2]) : TABS.find(t => t[0] === L.tab)[1];
    const mapFor = e.v === 'dag' && real(day(e.id).c) ? `kaart:${day(e.id).c}:${e.id}` : e.v === 'stad' ? `kaart:${e.id}` : '';
    L.el.innerHTML = `<div class="nav"><button data-a="terug">${I.back}${esc(label)}</button>${mapFor ? `<button data-a="${mapFor}">${I.kaart}Kaart</button>` : ''}</div><div class="scroll">${VIEW[e.v](e.id)}</div>`;
  } else if (L.tab === 'plekken') {
    L.el.innerHTML = plekkenTop() + plekkenBody();
    const slot = L.el.querySelector('.mapslot'); if (slot) slot.append(mapEl);
  } else if (L.tab === 'reis') L.el.innerHTML = `<div class="maptop">${seg('reisseg', U.reis, [['dagen', 'Dagen'], ['logboek', 'Logboek']])}</div><div class="scroll" style="margin-top:6px">${vReis()}</div>`;
  else L.el.innerHTML = `<div class="scroll root">${ROOT[L.tab]()}</div>`;
  const s = L.el.querySelector('.scroll'); if (s) s.scrollTop = L.top ? 0 : y;
  L.top = false;
  L.el.querySelectorAll('.strip').forEach((el, j) => {
    el.scrollLeft = sx[j] || 0;
    const on = el.querySelector('[aria-pressed=true]'); if (on && (on.offsetLeft < el.scrollLeft || on.offsetLeft + on.offsetWidth > el.scrollLeft + el.clientWidth)) el.scrollLeft = on.offsetLeft - el.clientWidth / 2 + on.offsetWidth / 2;
  });
  L.ver = ver;
  if (foc) [...L.el.querySelectorAll('[data-a]')].find(b => b.dataset.a === foc)?.focus({ preventScroll: true });
}
let active = null, shownModal = '';
function toToday(L) { const r = L.el.querySelector('.row.now'), s = L.el.querySelector('.scroll'); if (!r || !s) return; const y = e => e.getBoundingClientRect().top, c = r.parentElement.previousElementSibling; s.scrollTop += (c && y(r) - y(c) < 260 ? y(c) + 14 : y(r) - 80) - y(s); }
function render(anim) {
  const st = N.st[N.tab], want = [`${N.tab}/`, ...st.map((e, i) => `${N.tab}/${i}/${key(st.slice(0, i + 1))}`)];
  for (let i = live.length - 1; i >= 0; i--) {
    const L = live[i];
    if (L.tab === N.tab && !want.includes(L.key)) { live.splice(i, 1); if (anim === 'pop' && L === active) { L.el.classList.add('out'); setTimeout(() => L.el.remove(), 210); } else L.el.remove(); }
  }
  const k = want[want.length - 1]; let L = live.find(x => x.key === k), made = false;
  if (!L) { L = { key: k, tab: N.tab, el: Object.assign(document.createElement('section'), { className: 'layer' }), ver: -1 }; layers.append(L.el); live.push(L); made = true; }
  const moved = L !== active;
  if (moved && k === 'vandaag/') { visit = null; L.ver = -1; }
  if (L.ver !== ver) fill(L, st[st.length - 1], st.length);
  if (made && st.length && anim === 'push' && active && active.tab === N.tab) { L.el.classList.add('in'); setTimeout(() => L.el.classList.remove('in'), 300); }
  if (k === 'reis/' && (made || L.today) && U.reis === 'dagen' && onTrip()) toToday(L);
  L.today = false; active = L;
  live.forEach(x => { x.el.classList.toggle('off', x !== L); x.el.inert = x !== L; x.el.style.zIndex = x === L ? 2 : 1; });
  if (made && L.el.classList.contains('in')) { const under = live.find(x => x.key === want[want.length - 2]); if (under) { under.el.classList.remove('off'); setTimeout(() => under.el.classList.toggle('off', under !== active), 300); } }
  const mapOn = k === 'plekken/' && U.plek === 'kaart' && !offline() && G.state !== 'fail';
  $('.fade').classList.toggle('map', mapOn);
  $('.tabs').innerHTML = `<nav aria-label="Hoofdmenu">${TABS.map(([t, n]) => `<button data-a="tab:${t}" ${t === N.tab ? 'aria-current="page"' : ''}>${I[t]}${n}</button>`).join('')}</nav><button class="yen" data-a="reken" aria-label="Yen omrekenen en maten">¥</button>`;
  drawModal();
  if (mapOn) openMap();
  document.title = 'Japan';
}
let lock = null, before = null;
function drawModal() {
  const m = N.modal, k = m ? `${m.m}${m.m === 'pin' ? '' : key(m)}` : '';
  const html = !m ? '' : m.m === 'pin' ? pinCard(m.ids) : m.m === 'toon' ? vToon(m) : m.m === 'plek' ? placeSheet(m.w, m.i) : m.m === 'reken' ? vCalc() : m.m === 'lijst' ? sheet(`<h2>${U.scope.d ? longDate(day(U.scope.d)) : esc(C[U.scope.c].n)}</h2>`, list(placesIn(U.scope).map(placeRow))) : sheet('<h2>Weergave en voorbeelden</h2>', protoBody());
  if (modalEl._h !== html) { modalEl.innerHTML = html; modalEl._h = html; if (k === shownModal) modalEl.querySelectorAll('.sheet,.scrim,.card').forEach(e => { e.style.animation = 'none'; }); }
  const block = m && m.m !== 'pin';
  layers.inert = !!block; $('.tabs').inert = !!block;
  if (k !== shownModal) {
    if (block) { before = before || document.activeElement; modalEl.querySelector('.sheet,.toon')?.focus({ preventScroll: true }); }
    else if (before) { before.focus?.({ preventScroll: true }); before = null; }
    shownModal = k;
  }
  const toon = m?.m === 'toon'; paint(toon);
  const fit = toon && modalEl.querySelector('.vast');           // elke regel is een zinsdeel en breekt dus niet
  if (fit) for (let s = parseInt(fit.style.fontSize, 10); s > 20 && fit.scrollWidth > fit.clientWidth; s--) fit.style.fontSize = s - 1 + 'px';
  if (toon && !lock) { lock = navigator.wakeLock?.request('screen').catch(() => null) || null; }
  if (!toon && lock) { const l = lock; lock = null; Promise.resolve(l).then(x => x?.release?.()); }
}
const sys = matchMedia('(prefers-color-scheme:dark)');
function paint(white) {                                      // één effen kleur achter alles, ook onder de statusbalk
  const dark = S.theme === 'dark' || (S.theme === 'system' && sys.matches), root = document.documentElement;
  if (root.hasAttribute('data-dark') !== dark) root.toggleAttribute('data-dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  const frame = innerWidth >= 600; root.style.background = document.body.style.background = white && !frame ? '#fff' : '';
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = dark && !white ? '#101216' : '#ffffff';
  document.querySelector('.topbalk')?.classList.toggle('wit', !!white);
}

// ---------- handelingen ----------
function tick(k) {
  const it = tickBase.get(k); if (!it) return;
  const v = !it.done; popKey = v ? k : null;
  if (!naarRepo(k, v)) { S.ticks[k] = v; store.set('ticks', S.ticks); }
  ver++; render(); popKey = null;
}
// Hoort deze tik in de repo? Dan gaat hij in de wachtrij van SYNC.
function naarRepo(k, on) {
  const [, soort, id] = /^(prep|terug|wens|plan)\|(.+)$/.exec(k) || [];
  if (soort === 'plan') {
    const [, iso, regel] = /^([^|]+)\|(.+)$/.exec(id) || [], n = D.findIndex(d => d.iso === iso) + 1, p = (PLAN[n] || []).find(p => p.regel === regel); if (!p) return false;
    SYNC.tik({ k, on, soort, x: regel, file: `reis/dagen/${iso}.md` }, p.s === 'x'); return true;
  }
  if (soort === 'wens') {
    const w = W[id]; if (!w?.file) return false;
    if (w.st !== 'gedaan') store.set('was.' + id, w.st);
    SYNC.tik({ k, on, soort, x: w.t, file: w.file, was: store.get('was.' + id, 'uitgezocht') }, w.st === 'gedaan'); return true;
  }
  const p = soort && (soort === 'prep' ? PREP : TERUG).find(p => p.x === id); if (!p) return false;
  SYNC.tik({ k, on, soort, x: id, file: 'voorbereiding.md' }, !!p.on); return true;
}
function setMoment(m) { S.moment = m; store.set('moment', m); reset(); }
function reset() { live.splice(0).forEach(L => L.el.remove()); active = null; visit = null; ver++; U.reis = 'dagen'; U.log = 'alles'; U.scope = { c: null, d: null }; N = fresh(); history.pushState({ n: N }, ''); render(); }
const refresh = () => { ver++; render(); };
const top0 = () => { if (active) active.top = true; };
const A = {
  tab(t) {
    if (t === N.tab) {
      if (N.modal || N.st[t].length) return go(n => { n.modal = null; n.st[t] = []; });
      const s = active.el.querySelector('.scroll'); if (t === 'reis' && U.reis === 'dagen' && onTrip()) toToday(active); else s?.scrollTo({ top: 0, behavior: 'smooth' }); return;
    }
    const L = live.find(x => x.key === t + '/'); if (t === 'reis' && L && !N.st.reis.length) L.today = true;
    go(n => { n.tab = t; n.modal = null; }, true);
  },
  terug: back, sluit: back,
  dag: id => push('dag', +id), stad: id => push('stad', id), wens: id => push('wens', id), spiek: id => push('spiek', id),
  zinnen: () => push('zinnen'), praktisch: () => push('praktisch'), voorbereiding: () => push('voorbereiding'), sync: () => push('sync'), uitgaven: () => push('uitgaven'),
  dagnaar: id => go(n => { n.st[n.tab][n.st[n.tab].length - 1] = { v: 'dag', id: +id }; }, true),
  logboek() { U.reis = 'logboek'; ver++; go(n => { n.tab = 'reis'; n.st.reis = []; }); },
  wensen() { U.plek = 'wensen'; U.scope = { c: null, d: null }; ver++; go(n => { n.tab = 'plekken'; n.st.plekken = []; }); },
  kaart(v) { const [c, d] = v.split(':'); U.plek = 'kaart'; U.scope = { c, d: d ? +d : null }; ver++; go(n => { n.tab = 'plekken'; n.st.plekken = []; n.modal = null; }); },
  kaartpin(id) { const p = pin(id); if (offline()) return A.kaart(p.c); U.plek = 'kaart'; U.scope = { c: p.c, d: null }; ver++; go(n => { n.tab = 'plekken'; n.st.plekken = []; n.modal = { m: 'pin', ids: [id] }; }); },
  reisseg(v) { U.reis = v; top0(); refresh(); if (v === 'dagen' && onTrip()) toToday(active); },
  plekseg(v) { U.plek = v; ver++; N.modal ? go(n => { n.modal = null; }, true) : render(); },
  scope(c) { U.scope = { c: c || null, d: null }; G.fit = ''; top0(); ver++; N.modal ? go(n => { n.modal = null; }, true) : render(); },
  scoped(d) { U.scope = { c: U.scope.c, d: +d || null }; G.fit = ''; top0(); ver++; N.modal ? go(n => { n.modal = null; }, true) : render(); },
  log(v) { U.log = v; refresh(); },
  toggledone() { visit.open = !visit.open; refresh(); },
  tick,
  pinhit: (_, el) => hitPins(el.dataset.ids.split(' ')),
  pin(id) { if (offline() || G.state === 'fail') { const p = pin(id); return p.type === 'wens' ? modal('plek', { w: p.w, i: p.i }) : p.type === 'hotel' ? (hotels()[p.c] ? A.toon('hotel:' + p.c) : push('stad', p.c)) : push('dag', p.dag); } go(n => { n.modal = { m: 'pin', ids: [id] }; }, !!N.modal); },
  plek(v) { const [w, i] = v.split(':'); go(n => { n.modal = { m: 'plek', w, i: +i }; }, !!N.modal); },
  toon(v) { const [k, id, i] = v.split(':'); go(n => { n.modal = { m: 'toon', k, id, i }; }); },
  lijst: () => modal('lijst'), reken: () => modal('reken'), proto: () => modal('proto'),
  kaartopnieuw() { G.state = 'idle'; refresh(); },
  tool(t) { U.calc.tool = t; drawModal(); },
  draai() { U.calc.dir = U.calc.dir === 'y' ? 'e' : 'y'; U.calc.v = ''; drawModal(); },
  ref(v) { U.calc.v = v; $('#calcout').innerHTML = calcOut(); },
  toets(t) { const c = U.calc; c.v = t === '⌫' ? [...c.v].slice(0, -1).join('') : (c.v + t).replace(/^0+(?=\d)/, '').slice(0, 9); if (/^0+$/.test(c.v)) c.v = ''; $('#calcout').innerHTML = calcOut(); },
  zeg(i) { try { const u = new SpeechSynthesisUtterance(ZIN[i][1]); u.lang = 'ja-JP'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* geen stem */ } },
  nubij() { SYNC.ververs(true); refresh(); },
  token() { window.tokenScherm('', true); },
  moment: setMoment,
  thema(t) { S.theme = t; store.set('theme', t); paint(); refresh(); },
  net(v) { S.offline = v === 'uit'; store.set('offline', S.offline); online(); },
  wis() { S.ticks = {}; store.set('ticks', {}); reset(); },
};
function online() { if (!offline()) { SYNC.stuur(); if (G.state === 'fail') G.state = 'idle'; } refresh(); drawPanel(); }
addEventListener('online', online); addEventListener('offline', online);
sys.addEventListener('change', () => { paint(); refresh(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const a = b.dataset.a, i = a.indexOf(':'); A[i < 0 ? a : a.slice(0, i)]?.(i < 0 ? '' : a.slice(i + 1), b);
  drawPanel();
});
addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
// Vel naar beneden slepen om te sluiten
let drag = null;
modalEl.addEventListener('pointerdown', e => { const t = e.target.closest('.sheet .top'); if (t && !e.target.closest('button')) drag = { y: e.clientY, el: t.parentElement, d: 0 }; });
addEventListener('pointermove', e => { if (drag) { drag.d = Math.max(0, e.clientY - drag.y); drag.el.style.transform = `translateY(${drag.d}px)`; } });
const drop = () => { if (!drag) return; const g = drag; drag = null; if (g.d > 90) back(); else g.el.style.transform = ''; };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

// Op een breed scherm staan de prototypeknoppen naast de telefoon
const panel = Object.assign(document.createElement('aside'), { className: 'protopanel' }); document.body.append(panel);
function drawPanel() { panel.innerHTML = protoBody(); }

paint();
if (history.state?.n) N = history.state.n; else history.replaceState({ n: N }, '');
drawPanel(); render();
SYNC.veranderd = () => { refresh(); drawPanel(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && echt() && !N.modal) { dagNu = now(); visit = null; refresh(); } });
let minuut = hhmm(new Date()), dagNu = now();
setInterval(() => {
  const m = hhmm(new Date()); if (document.hidden || !echt() || m === minuut) return; minuut = m;
  if (N.modal) return; if (dagNu !== now()) { dagNu = now(); visit = null; }
  const h = visit?.hero && plan(dagNu).find(i => i.key === visit.hero); if (h && mins(clock()) - mins(h.t) > 20) visit = null;
  refresh();
}, 5000);
SYNC.stuur();
})();
