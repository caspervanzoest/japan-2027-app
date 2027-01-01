// Gegevens ophalen uit de privérepo en vinkjes terugschrijven, via de contents-API van GitHub.
// Lezen: eerst de bestandenlijst van de repo, daarna alleen de bestanden die veranderd zijn. gegevens.js maakt er
// window.DATA van. Een vinkje wijzigt één regel in voorbereiding.md of een dagbestand, of het veld status van een wens.
// De app legt een tik in een wachtrij; pas als GitHub hem heeft, gaat hij eruit. Bij een conflict (iemand anders
// schreef intussen) leest hij opnieuw en past hij dezelfde wijziging toe op de nieuwe versie.
(() => {
'use strict';
const REPO = 'caspervanzoest/japan-2027', VAST = 'app/gegevens.json', LIJST = 'voorbereiding.md';
const NODIG = /^(app\/gegevens\.json|voorbereiding\.md|praktisch\.md|(reis\/dagen|wensen|log|notities)\/[^/]+\.md)$/;
const LS = { get: k => localStorage.getItem('jp.' + k), set: (k, v) => { try { localStorage.setItem('jp.' + k, v); } catch { /* vol */ } } };
const json = (k, d) => { try { return JSON.parse(LS.get(k)) ?? d; } catch { return d; } };
const files = json('repo', {});                              // laatst bekende { sha, t } per bestand, voor offline
const schoon = s => s.replace(/\u00ad/g, '').trim();

const gh = (path, opt = {}) => fetch(`https://api.github.com/repos/${REPO}/${path}`, {
  cache: 'no-store', signal: AbortSignal.timeout(20000), ...opt,
  headers: { Authorization: 'Bearer ' + LS.get('ghtok'), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...opt.headers } });
const api = (path, opt = {}) => gh(`contents/${path.split('/').map(encodeURIComponent).join('/')}${opt.method ? '' : '?ref=main'}`, opt);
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
  onthoud(path, j.sha, t); return { tekst: t, sha: j.sha };
}
const bewaarRepo = () => LS.set('repo', JSON.stringify(files));
function onthoud(path, sha, t) {
  // Een bestand dat niet te lezen is, mag de app niet stukmaken: dan blijft de vorige versie gelden.
  const stuk = path.endsWith('.md') && !GEGEVENS.geldig(path, t);
  files[path] = stuk ? { sha, t: files[path]?.t ?? '', stuk: 1 } : { sha, t }; bewaarRepo();
}
const tekst = p => files[p]?.t || '';
const net = {};                                              // zojuist zelf geschreven: { pad: [oude sha, tijd] }

// ---------- markdown ----------
const REGEL = /^(\s*[-*] \[)([ xX])(\] )(.+?)\s*$/;
const deelVan = l => /^##\s+plan\b/i.test(l) ? 'plan' : /terugreis/i.test(l) ? 'terug' : 'prep';
function leesLijst(md) {
  const uit = { prep: [], terug: [] }; let deel = 'prep';
  for (const l of md.split('\n')) {
    if (/^#+\s/.test(l)) { deel = deelVan(l); continue; }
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
    if (/^#+\s/.test(l)) deel = deelVan(l);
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
// Zet de bestanden om naar window.DATA. De objecten zelf blijven bestaan, zodat de draaiende app de nieuwe inhoud ziet.
// Geeft true als de app opnieuw moet starten: andere dagen, datums of vaste gegevens.
let vorm = '';
function verwerk() {
  if (!files[VAST]) return false;
  const vast = JSON.parse(tekst(VAST)), t = {}; for (const p in files) if (p !== VAST && files[p].t) t[p] = files[p].t;
  const g = GEGEVENS.bouw(t, vast), l = leesLijst(tekst(LIJST));
  SYNC.stuk = [...new Set([...Object.keys(files).filter(p => files[p].stuk), ...g.fouten])];
  if (!g.D.length || g.D.some((d, i) => d.n !== i + 1)) return false;   // dagen onvolledig: hou wat er staat
  const nieuw = { ...vast, ...g, PREP: l.prep, TERUG: l.terug }, v = JSON.stringify([files[VAST].sha, g.D.map(d => [d.iso, d.c]), Object.keys(g.C)]);
  if (!window.DATA) { window.DATA = nieuw; vorm = v; return false; }
  if (v !== vorm) return true;
  for (const k of ['D', 'LOG', 'ZIN', 'CONTACT', 'PREP', 'TERUG']) DATA[k].splice(0, DATA[k].length, ...nieuw[k]);
  for (const k of ['X', 'PLAN', 'W', 'K', 'SPIEK', 'HOTEL', 'TAXFREE']) { for (const x in DATA[k]) delete DATA[k][x]; Object.assign(DATA[k], nieuw[k]); }
  DATA.JR = nieuw.JR; DATA.MIJN = nieuw.MIJN;
  return false;
}
function bijgewerkt() {
  SYNC.laatst = new Date().toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); LS.set('laatst', SYNC.laatst);
}

// Haalt op wat veranderd is. Offline of bij een fout blijft de bewaarde kopie staan. Geeft true als herstarten nodig is.
SYNC.laad = async () => {
  if (LS.get('ghtok')) try {
    const r = controle(await gh('git/trees/main?recursive=1')), boom = (await r.json()).tree.filter(x => x.type === 'blob' && NODIG.test(x.path));
    const exp = Date.parse((r.headers.get('github-authentication-token-expiration') || '').replace(' UTC', 'Z').replace(' ', 'T'));
    if (exp) LS.set('tokenTot', SYNC.token = new Date(exp).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }));
    // Vlak na een eigen schrijfactie kan de lijst nog de oude versie noemen; die slaan we over.
    const op = boom.filter(x => files[x.path]?.sha !== x.sha && !(net[x.path]?.[0] === x.sha && Date.now() - net[x.path][1] < 60000));
    const haal = async () => { for (let x; (x = op.shift());) onthoud(x.path, x.sha, van64((await controle(await gh('git/blobs/' + x.sha)).json()).content)); };
    await Promise.all(Array.from({ length: 8 }, haal));
    const er = new Set(boom.map(x => x.path)); for (const p in files) if (!er.has(p) && !net[p]) delete files[p];
    bewaarRepo(); SYNC.fout = null; bijgewerkt();
  } catch (e) { SYNC.fout = e instanceof Fout ? e.message : null; }
  return verwerk();
};

// Start: verse gegevens als het vlot gaat, anders de bewaarde kopie en later bijwerken.
SYNC.start = async () => {
  const p = SYNC.laad();
  await (files[VAST] && files[LIJST] ? Promise.race([p, new Promise(k => setTimeout(k, 2500))]) : p);
  if (window.DATA) return;
  verwerk(); p.then(opnieuw => opnieuw ? location.reload() : SYNC.veranderd());
};

let klok = 0;
// op: { k, x, on, soort: 'prep' | 'terug' | 'plan' | 'wens', file, was }. basis = wat er nu in de repo staat.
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
    const na = (await controle(r, true).json().catch(() => ({}))).content?.sha; net[path] = [sha, Date.now()]; onthoud(path, na || '', nieuw); return weg;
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
  SYNC.bezig = false; if (!verwerk()) SYNC.veranderd();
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
