// Gegevens ophalen uit de privérepo en vinkjes terugschrijven, via de contents-API van GitHub.
// Een vinkje wijzigt één regel in voorbereiding.md ("- [ ]" / "- [x]") of het veld status van een wens.
// De app legt een tik in een wachtrij; pas als GitHub hem heeft, gaat hij eruit. Bij een conflict (iemand anders
// schreef intussen) leest hij opnieuw en past hij dezelfde wijziging toe op de nieuwe versie.
(() => {
'use strict';
const REPO = 'caspervanzoest/japan-2027', DATA = 'design/mockup/data.json', LIJST = 'voorbereiding.md';
const LS = { get: k => localStorage.getItem('jp.' + k), set: (k, v) => { try { localStorage.setItem('jp.' + k, v); } catch { /* vol */ } } };
const json = (k, d) => { try { return JSON.parse(LS.get(k)) ?? d; } catch { return d; } };
const files = json('bestanden', {});                         // laatst bekende tekst per bestand, voor offline
const schoon = s => s.replace(/\u00ad/g, '').trim();

const api = (path, opt = {}) => fetch(`https://api.github.com/repos/${REPO}/contents/${path.split('/').map(encodeURIComponent).join('/')}${opt.method ? '' : '?ref=main'}`, {
  cache: 'no-store', signal: AbortSignal.timeout(20000), ...opt,
  headers: { Authorization: 'Bearer ' + LS.get('ghtok'), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...opt.headers } });
class Fout extends Error {}
function controle(r, schrijven) {
  if (r.ok) return r;
  if (r.status === 401) throw new Fout('Het GitHub-token is verlopen of ingetrokken.');
  if (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0') throw new Fout('GitHub is even te druk, straks opnieuw.');
  if (r.status === 403 || r.status === 404) throw new Fout(schrijven ? 'Het GitHub-token mag niet schrijven.' : 'Het GitHub-token kan niet bij de reisgegevens.');
  throw new Fout('GitHub gaf fout ' + r.status + '.');
}
const van64 = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
const naar64 = t => btoa(Array.from(new TextEncoder().encode(t), b => String.fromCharCode(b)).join(''));
async function lees(path) {
  const j = await controle(await api(path)).json(), t = van64(j.content);
  onthoud(path, t); return { tekst: t, sha: j.sha };
}
function onthoud(path, t) { files[path] = t; LS.set('bestanden', JSON.stringify(files)); }

// ---------- markdown ----------
const REGEL = /^(\s*[-*] \[)([ xX])(\] )(.+?)\s*$/;
function leesLijst(md) {
  const uit = { prep: [], terug: [] }; let deel = 'prep';
  for (const l of md.split('\n')) {
    if (/^#+\s/.test(l)) { deel = /terugreis/i.test(l) ? 'terug' : 'prep'; continue; }
    const m = REGEL.exec(l); if (!m) continue;
    const [x, ...dl] = m[4].split(' · ');
    uit[deel].push({ x: schoon(x), on: m[2] !== ' ', ...(dl.length ? { dl: dl.join(' · ') } : {}) });
  }
  return uit;
}
const kop = md => /^---\r?\n[\s\S]*?\r?\n---/.exec(md)?.[0] || '';
const leesStatus = md => /^status:[ \t]*([a-z]+)/m.exec(kop(md))?.[1];
// Past één wachtende tik toe. Geeft null als de regel er niet meer is.
function pasToe(md, op) {
  if (op.soort === 'wens') {
    const k = kop(md), n = k.replace(/^(status:[ \t]*)[a-z]+/m, `$1${op.on ? 'gedaan' : op.was || 'uitgezocht'}`);
    return leesStatus(md) ? (op.on === (leesStatus(md) === 'gedaan') ? md : n + md.slice(k.length)) : null;
  }
  let deel = 'prep', raak = false;
  const uit = md.split('\n').map(l => {
    if (/^#+\s/.test(l)) deel = /terugreis/i.test(l) ? 'terug' : 'prep';
    const m = REGEL.exec(l);
    if (raak || !m || deel !== op.soort || schoon(m[4].split(' · ')[0]) !== op.x) return l;
    raak = true;
    return (m[2] !== ' ') === op.on ? l : l.replace(REGEL, `$1${op.on ? 'x' : ' '}$3$4`);
  });
  return raak ? uit.join('\n') : null;
}

// ---------- toestand ----------
const SYNC = window.SYNC = { laatst: LS.get('laatst'), token: LS.get('tokenTot'), fout: null, bezig: false, queue: json('wachtrij', []), veranderd() {}, magWeg: () => true };
const bewaar = () => LS.set('wachtrij', JSON.stringify(SYNC.queue));
function verwerk() {                                         // laatst bekende bestanden naar window.DATA
  const d = window.DATA; if (!d) return;
  const l = leesLijst(files[LIJST] || '');
  d.PREP ??= []; d.TERUG ??= [];
  d.PREP.splice(0, d.PREP.length, ...l.prep); d.TERUG.splice(0, d.TERUG.length, ...l.terug);
  for (const w of Object.values(d.W || {})) if (w.file && files[w.file]) w.st = leesStatus(files[w.file]) || w.st;
}
function bijgewerkt() {
  SYNC.laatst = new Date().toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); LS.set('laatst', SYNC.laatst);
}

// Haalt alles op. Offline of bij een fout blijft de bewaarde kopie staan.
SYNC.laad = async () => {
  let vers = false;
  if (LS.get('ghtok')) try {
    const r = controle(await api(DATA, { headers: { Accept: 'application/vnd.github.raw+json' } }));
    const t = await r.text(), d = JSON.parse(t);
    const exp = Date.parse((r.headers.get('github-authentication-token-expiration') || '').replace(' UTC', 'Z').replace(' ', 'T'));
    if (exp) LS.set('tokenTot', SYNC.token = new Date(exp).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }));
    await Promise.all([LIJST, ...Object.values(d.W || {}).map(w => w.file).filter(Boolean)].map(lees));
    vers = t !== LS.get('mockdata'); LS.set('mockdata', t); SYNC.fout = null; bijgewerkt();
  } catch (e) { SYNC.fout = e instanceof Fout ? e.message : null; }
  if (!window.DATA) { window.DATA = json('mockdata', null); vers = false; }
  verwerk();
  return vers;                                               // true: data.json is veranderd terwijl de app al draaide
};

// Start: verse gegevens als het vlot gaat, anders de bewaarde kopie en later bijwerken.
SYNC.start = async () => {
  const p = SYNC.laad();
  await (LS.get('mockdata') ? Promise.race([p, new Promise(k => setTimeout(k, 2500))]) : p);
  if (window.DATA) return;
  window.DATA = json('mockdata', null); verwerk(); p.then(() => SYNC.veranderd());
};

let klok = 0;
// op: { k, x, on, soort: 'prep' | 'terug' | 'wens', file, was }. basis = wat er nu in de repo staat.
SYNC.tik = (op, basis) => {
  const i = SYNC.queue.findIndex(q => q.k === op.k); if (i >= 0) SYNC.queue.splice(i, 1);
  // Terug naar wat er al staat: niets te doen. Behalve als de vorige tik misschien net verstuurd wordt.
  if (op.on !== basis || SYNC.bezig) SYNC.queue.push({ ...op, id: Date.now() + Math.random() });
  bewaar(); clearTimeout(klok); klok = setTimeout(SYNC.stuur, 2500);   // een mistik kun je zo nog terugdraaien
};

async function schrijf(path, ops) {
  for (let poging = 0; ; poging++) {
    const { tekst, sha } = await lees(path), weg = []; let nieuw = tekst;
    for (const op of ops) { const n = pasToe(nieuw, op); if (n === null) weg.push(op.x); else nieuw = n; }
    if (nieuw === tekst) return weg;
    const wat = ops.length === 1 ? `${ops[0].x} ${ops[0].on ? 'afgevinkt' : 'weer open'}` : `${ops.length} vinkjes bijgewerkt`;
    const r = await api(path, { method: 'PUT', body: JSON.stringify({ message: 'App: ' + wat, content: naar64(nieuw), sha, branch: 'main' }) });
    if ((r.status === 409 || r.status === 422) && poging < 4) { await new Promise(k => setTimeout(k, 400 * (poging + 1))); continue; }
    controle(r, true); onthoud(path, nieuw); return weg;
  }
}
SYNC.stuur = async () => {
  clearTimeout(klok);
  if (SYNC.bezig || !SYNC.queue.length || !SYNC.magWeg() || navigator.onLine === false || !LS.get('ghtok')) return;
  SYNC.bezig = true;
  try {
    const per = Map.groupBy ? Map.groupBy([...SYNC.queue], q => q.file) : SYNC.queue.reduce((m, q) => m.set(q.file, [...(m.get(q.file) || []), q]), new Map());
    const kwijt = [];
    for (const [path, ops] of per) {                         // na elkaar: elke schrijfactie is een commit op dezelfde branch
      kwijt.push(...await schrijf(path, ops));
      const klaar = new Set(ops.map(o => o.id));             // een nieuwere tik op hetzelfde punt blijft staan
      SYNC.queue = SYNC.queue.filter(q => !klaar.has(q.id)); bewaar();
    }
    SYNC.fout = kwijt.length ? `Niet meer in de lijst: ${kwijt.join(', ')}` : null; bijgewerkt();
  } catch (e) { SYNC.fout = e instanceof Fout ? e.message : null; }   // geen verbinding: gewoon laten wachten
  SYNC.bezig = false; verwerk(); SYNC.veranderd();
  if (SYNC.queue.length && !SYNC.fout) klok = setTimeout(SYNC.stuur, 15000);
};
// Eerst versturen, dan ophalen. Zo wint een wachtende tik van een oudere stand op GitHub.
let laatstOp = Date.now();
SYNC.ververs = async (altijd) => {
  await SYNC.stuur();
  if (SYNC.bezig || !SYNC.magWeg() || (!altijd && Date.now() - laatstOp < 60000)) return;
  laatstOp = Date.now();
  if (await SYNC.laad()) return location.reload();
  SYNC.veranderd();
};
document.addEventListener('visibilitychange', () => document.hidden ? SYNC.stuur() : SYNC.ververs());
addEventListener('online', () => SYNC.stuur());
SYNC._test = { pasToe, leesLijst, leesStatus };
})();
