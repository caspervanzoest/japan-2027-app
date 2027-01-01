// Van markdown naar gegevens voor de app. Geen netwerk en geen scherm, zodat dit los te testen is (test/gegevens.mjs).
// De formaten staan in CLAUDE.md van de privérepo. Een bestand met een fout slaat alleen zichzelf over.
(root => {
'use strict';

// ---------- YAML, alleen het deel dat wij gebruiken ----------
function yaml(src) {
  const L = src.split(/\r?\n/); let i = 0;
  const inspr = l => /^ */.exec(l)[0].length;
  const kaal = l => {                                        // commentaar weg, maar niet binnen aanhalingstekens
    let q = '';
    for (let n = 0; n < l.length; n++) {
      const c = l[n];
      if (q) { if (c === '\\' && q === '"') n++; else if (c === q) q = ''; }
      else if ((c === '"' || c === "'") && /(^|[\s[,:])$/.test(l.slice(0, n))) q = c;
      else if (c === '#' && (n === 0 || /\s/.test(l[n - 1]))) return l.slice(0, n).trimEnd();
    }
    return l.trimEnd();
  };
  const volgende = () => { while (i < L.length && !kaal(L[i]).trim()) i++; return i < L.length; };
  function waarde(t) {
    t = t.trim();
    if (t[0] === '"') return JSON.parse(t);
    if (t[0] === "'") return t.slice(1, -1).replace(/''/g, "'");
    if (t === '{}') return {};
    if (t[0] === '[') {
      if (!t.endsWith(']')) throw new Error('lijst niet afgesloten: ' + t);
      const uit = []; let q = '', d = 0, s = '';
      for (const c of t.slice(1, -1)) {
        if (q) { s += c; if (c === q) q = ''; continue; }
        if (c === '"' || c === "'") q = c; else if (c === '[') d++; else if (c === ']') d--;
        if (c === ',' && !d) { uit.push(s); s = ''; } else s += c;
      }
      if (s.trim()) uit.push(s); return uit.map(waarde);
    }
    if (t === 'true') return true; if (t === 'false') return false;
    if (t === '' || t === 'null' || t === '~') return null;
    return /^-?\d+(\.\d+)?$/.test(t) ? +t : t;
  }
  function blok(min) {
    if (!volgende() || inspr(L[i]) < min) return null;
    const n = inspr(L[i]); return /^- |^-$/.test(L[i].slice(n)) ? rij(n) : kaart(n);
  }
  function rij(n) {
    const uit = [];
    while (volgende() && inspr(L[i]) === n && /^-( |$)/.test(L[i].slice(n))) {
      const rest = kaal(L[i].slice(n + 1)).trim();
      if (/^[\w-]+:( |$)/.test(rest)) { L[i] = ' '.repeat(n + 1) + L[i].slice(n + 1); uit.push(kaart(inspr(L[i]))); }
      else if (rest) { i++; uit.push(waarde(rest)); } else { i++; uit.push(blok(n + 1)); }
    }
    return uit;
  }
  function kaart(n) {
    const uit = {};
    while (volgende() && inspr(L[i]) === n) {
      const m = /^([^\s:][^:]*):(?:\s+(.*))?$/.exec(kaal(L[i]).slice(n)); if (!m) throw new Error('regel niet begrepen: ' + L[i].trim());
      const k = m[1].trim(), v = (m[2] || '').trim(); i++;
      if (/^\|[-+]?$/.test(v)) {
        const r = []; let d = -1;
        while (i < L.length && (!L[i].trim() || inspr(L[i]) > n)) { if (d < 0 && L[i].trim()) d = inspr(L[i]); r.push(L[i].slice(Math.max(d, 0)).trimEnd()); i++; }
        uit[k] = r.join('\n').replace(/\n+$/, '');
      } else if (v) uit[k] = waarde(v);
      else uit[k] = volgende() && (inspr(L[i]) > n || (inspr(L[i]) === n && /^- /.test(L[i].slice(n)))) ? blok(n) : null;
    }
    return uit;
  }
  return blok(0) || {};
}
function splits(md) {                                        // [frontmatter, tekst]
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(md); return m ? [yaml(m[1]), md.slice(m[0].length)] : [{}, md];
}

// ---------- hulpjes ----------
const schoon = s => String(s ?? '').replace(/\u00ad/g, '').trim();
const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
const plat = s => schoon(s).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
const punten = t => t.split('\n').map(l => /^[-*] (?!\[.\])(.+)/.exec(l)).filter(Boolean).map(m => m[1].trim());
const eerste = t => plat(t.replace(/<!--[\s\S]*?-->/g, '').split(/\n\s*\n/).map(s => s.trim()).find(s => s && !s.startsWith('#')) || '').replace(/\s+/g, ' ');
const slug = p => p.split('/').pop().replace(/\.md$/, '');
const WD = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'], MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const datum = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const kortDag = d => `${WD[d.getDay()]} ${d.getDate()} ${MND[d.getMonth()]}`;
const lees = d => d ? `${d.getDate()} ${MND[d.getMonth()]} ${d.getFullYear()}` : '';

// ---------- plan ----------
const PLANREGEL = /^\s*[-*] \[([ xX?!])\] (.+?)\s*$/;
function plan(tekst) {
  const uit = []; let aan = false;
  for (const l of tekst.replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    if (/^#/.test(l)) { aan = /^##\s+plan\b/i.test(l); continue; }
    const m = aan && PLANREGEL.exec(l); if (!m) continue;
    const [kop, ...rest] = m[2].split(' · '), tijd = /^(\d{1,2})[:.](\d\d)\s+(.+)$/.exec(kop);
    const it = { s: m[1].toLowerCase(), t: tijd ? tijd[1].padStart(2, '0') + ':' + tijd[2] : '', x: plat(tijd ? tijd[3] : kop), regel: schoon(kop) }, nt = [];
    for (const r of rest.map(schoon)) {
      let k;
      if ((k = /^wens:\s*([\w-]+)$/i.exec(r))) it.w = k[1];
      else if ((k = /^boeking:\s*(.+)$/i.exec(r))) it.b = k[1];
      else if (/^contant$/i.test(r)) it.cash = 1;
      else if (!/^(voorstel|groep|kaartje:.*)$/i.test(r) && r) nt.push(plat(r));
    }
    if (nt.length) it.nt = nt.join(' · ');
    uit.push(it);
  }
  return uit;
}

// ---------- alles bij elkaar ----------
// files: { pad: tekst }. vast: app/gegevens.json. Geeft nieuwe gegevens plus een lijst van bestanden met een fout.
function bouw(files, vast) {
  const C = JSON.parse(JSON.stringify(vast.C)), fouten = [], opNaam = {};
  for (const [c, x] of Object.entries(C)) opNaam[x.n.toLowerCase()] = c;
  const stad = s => { const n = schoon(s); if (!n) return null; return opNaam[n.toLowerCase()] ??= (C[n] = { n, ja: '' }, n); };
  const elk = (map, f) => Object.keys(files).filter(p => p.startsWith(map) && p.endsWith('.md')).sort().forEach(p => { try { f(p, ...splits(files[p])); } catch (e) { fouten.push(slug(p)); console.warn(p, e); } });
  const g = { C, D: [], X: {}, PLAN: {}, JR: null, LOG: [], W: {}, K: {}, ZIN: [], SPIEK: {}, CONTACT: [], HOTEL: {}, MIJN: null, TAXFREE: { drempel: 5000 }, fouten };

  elk('reis/dagen/', (p, y, t) => {
    const date = datum(y.datum || slug(p)), n = y.dag; if (!date || !n) throw new Error('dag of datum ontbreekt');
    g.D.push({ n, date, iso: slug(p), dt: kortDag(date), c: stad(y.stad), x: schoon(y.titel), vrij: !!y.vrij, hotel: schoon(y.overnachting), prog: arr(y.groepsprogramma).map(plat), jr: !!y.jrpass });
    const x = {}, r = y.transfer, e = y.excursie;
    if (r) x.transfer = { van: r.van, naar: r.naar, met: r.vervoer, vertrek: r.vertrek, bagage: r.bagage };
    if (e) x.excursie = { naam: e.naam, prijs: schoon(e.prijs), beslis: schoon(e.beslissen_voor), keuze: e.keuze || 'open' };
    for (const k of ['voorbereiden', 'meenemen']) if (arr(y[k]).length) x[k] = arr(y[k]).map(schoon);
    g.X[n] = x; g.PLAN[n] = plan(t);
  });
  g.D.sort((a, b) => a.n - b.n);
  g.D.forEach((d, i) => { if (d.n !== i + 1) fouten.push(`dag ${i + 1}`); });
  const jr = g.D.filter(d => d.jr).map(d => d.n); if (jr.length) g.JR = [jr[0], jr[jr.length - 1]];

  elk('wensen/', (p, y, t) => {
    if (y.status === 'vervallen') return;
    const pl = arr(y.plekken).map(q => {
      const m = /^(.*?)\s*\(([^()]*[\u3040-\u30ff\u4e00-\u9fff][^()]*)\)\s*$/.exec(q.naam || '');
      const o = { n: m ? m[1] : schoon(q.naam), ja: m?.[2], c: stad(q.stad), plaats: q.plaats, addr: q.adres_japans || q.adres, tel: q.telefoon, open: q.open && String(q.open).replace(/\s*[-–]\s*/, '–'), moment: q.moment, warn: q.let_op, ll: q.ll };
      if (q.dicht !== undefined) o.dicht = arr(q.dicht).map(String);
      if (q.contant) o.contant = true; if (q.ll_ongeveer) o.llOngeveer = 1;
      for (const k in o) if (o[k] == null) delete o[k];
      return o;
    }).filter(q => q.c);
    g.W[slug(p)] = { t: schoon(y.titel) || slug(p), st: y.status || 'idee', dag: y.dag || undefined, budget: y.budget || undefined, steden: [...new Set([...arr(y.steden).map(stad), ...pl.map(q => q.c)])], pl, sum: schoon(y.kort) || eerste(t), chk: lees(datum(y.gecontroleerd)) || undefined, file: p };
  });
  // Staat een wens op een dag in het plan, dan geldt die dag; het veld dag in de wens is dan niet nodig.
  for (const [n, a] of Object.entries(g.PLAN)) for (const it of a) { if (it.w && !g.W[it.w]) delete it.w; else if (it.w && !g.W[it.w].dag) g.W[it.w].dag = +n; }

  elk('log/', (p, y, t) => {
    const m = /^(\d{4}-\d\d-\d\d)(?:T(\d\d)(\d\d))?/.exec(slug(p)), d = g.D.find(d => d.iso === m?.[1])?.n || y.dag; if (!g.D[d - 1]) return;
    const regels = t.trim().split(/\n\s*\n/);
    g.LOG.push({ d, t: schoon(y.tijd) || (m?.[2] ? `${m[2]}:${m[3]}` : ''), k: y.soort === 'eten' || y.soort === 'gegeten' ? 'eten' : y.soort || 'notitie', x: plat(y.titel || regels[0] || '').replace(/\s+/g, ' ').replace(/\.$/, ''), p: schoon(y.plek), y: +y.prijs_yen || 0, tf: !!y.taxfree, pay: y.betaald || undefined, r: +y.cijfer || 0, w: y.wens || undefined });
  });
  g.LOG.sort((a, b) => a.d - b.d || (a.t < b.t ? -1 : 1));

  const not = []; elk('notities/', (p, y, t) => not.push([slug(p), y, t]));
  not.sort((a, b) => (a[1].volgorde ?? 500) - (b[1].volgorde ?? 500));
  for (const [id, y, t] of not) {
    if (y.soort === 'kaartje') g.K[id.replace(/^kaartje-/, '')] = { t: schoon(y.titel), ja: String(y.japans || '').trim(), uitleg: y.uitleg, nl: eerste(t) || schoon(y.titel), telnl: y.toelichting, tel: y.telefoon, wens: y.wens };
    else if (y.soort === 'zinnen') g.ZIN.push(...punten(t).map(r => r.split(' · ').map(schoon)).filter(z => z.length >= 2).map(z => [z[0], z[1], z[2] || '']));
    else { const i = punten(t).map(plat); g.SPIEK[id] = { t: schoon(y.titel) || id, items: i.length ? i : [eerste(t)].filter(Boolean), steden: y.steden ? arr(y.steden).map(stad) : undefined }; if (y.drempel_yen) g.TAXFREE.drempel = y.drempel_yen; }
  }

  elk('praktisch', (p, y) => {
    for (const [s, h] of Object.entries(y.hotels || {})) if (h && (h.japans || h.adres)) g.HOTEL[stad(s)] = { n: h.naam, ja: h.japans || h.naam, addr: h.adres || '', tel: h.telefoon, ll: h.ll };
    g.CONTACT = arr(y.contacten).map(c => ({ n: schoon(c.naam), tel: c.telefoon ? String(c.telefoon) : undefined, s: schoon(c.toelichting) || (c.telefoon ? '' : 'Nummer nog niet bekend'), gids: c.gids ? 1 : undefined }));
    if (y.maten) g.MIJN = { schoen: +String(y.maten.schoen || '').replace(/\D+/g, '') || undefined, voet: y.maten.voet, kleding: y.maten.kleding };
  });
  const gids = g.CONTACT.find(c => c.gids); if (gids?.tel && g.K.kwijt) Object.assign(g.K.kwijt, { tel: gids.tel, telnl: gids.n });
  return g;
}
// Is dit bestand op zichzelf bruikbaar? Zo niet, dan houdt sync.js de vorige versie.
function geldig(p, md) {
  try { const [y] = splits(md); return !p.startsWith('reis/dagen/') || (Number.isInteger(y.dag) && !!datum(y.datum || slug(p)) && !!schoon(y.stad)); } catch { return false; }
}
root.GEGEVENS = { yaml, splits, plan, bouw, schoon, geldig };
})(typeof window === 'undefined' ? globalThis : window);
