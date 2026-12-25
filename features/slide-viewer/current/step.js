/* slide-viewer build step: SLIDE_DECKS and SLIDE_EXPLAIN checked before anything is written.
   SLIDE_DECKS = {<deckId>: {label, pages, match: [strings], titles: {"<page>": "<title>"}}}
     deckId: letters, digits, "_" or "-" (the folder deck/<deckId>/ beside the page holds
     its pictures, NN.webp); label: the deck's name as the viewer heads it; pages: how many
     slides (1 to 999); match: the words a question's source line uses for this deck (each
     at least 2 characters; never one found, as whole words, inside another deck's: "Absorption"
     beside "Absorption I", since a line naming the one would name both); titles: optional, a page's title by its number; omit: optional,
     page numbers the course does not show (no picture: the card shows its text, the viewer says so).
   SLIDE_EXPLAIN = {"<deckId>/<page>": {title, lines: [...], said, cite}}   (optional)
     title: what the slide teaches, a few words; lines: the points, at least one; said:
     optional, what the professor said in class; cite: optional, the source of the lines.
   A key that is not listed here is refused, so a misspelt field cannot be ignored. A page
   outside its deck is refused. All text is plain text: the module escapes it, so a tag or
   an entity such as &mdash; would show as written, and is refused (a bare < as in
   "CrCl < 30" is fine). A course without SLIDE_DECKS builds as if the module were off
   (nothing is linked), unless it has SLIDE_EXPLAIN, which then names decks that do not exist. */
const errs = [], ID = /^[A-Za-z0-9_-]+$/, MARK = /<[A-Za-z!\/?]|&[#A-Za-z0-9]+;/;
const str = v => typeof v === 'string' && v.trim().length > 0;
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const plain = (v, at) => { if(typeof v === 'string' && MARK.test(v)) errs.push(`${at}: plain text only (no tags or entities such as &mdash;): "${v.slice(0, 40)}"`); };
const only = (o, keys, at) => Object.keys(o).forEach(k => { if(!keys.includes(k)) errs.push(`${at}: unknown key "${k}" (allowed: ${keys.join(', ')})`); });
const hasDecks = typeof SLIDE_DECKS !== 'undefined', hasEx = typeof SLIDE_EXPLAIN !== 'undefined';
let decks = 0, pages = 0, explained = 0;
if(hasDecks){
  if(!isObj(SLIDE_DECKS) || !Object.keys(SLIDE_DECKS).length) throw new Error('slide-viewer: SLIDE_DECKS must be an object with at least one deck');
  const seenMatch = {};
  for(const [id, d] of Object.entries(SLIDE_DECKS)){
    const at = `SLIDE_DECKS "${id}"`;
    decks++;
    if(!ID.test(id)) errs.push(`${at}: a deck id is letters, digits, "_" or "-"`);
    if(!isObj(d)){ errs.push(`${at} must be an object`); continue; }
    only(d, ['label', 'pages', 'match', 'titles', 'omit'], at);
    if(d.omit !== undefined && (!Array.isArray(d.omit) || d.omit.some(n => !Number.isInteger(n) || n < 1 || n > (d.pages || 0)))) errs.push(`${at}: omit must list page numbers of the deck`);
    if(!str(d.label)) errs.push(`${at}: label is missing`); else plain(d.label, at);
    const okPages = Number.isInteger(d.pages) && d.pages >= 1 && d.pages <= 999;
    if(!okPages) errs.push(`${at}: pages must be a whole number from 1 to 999`); else pages += d.pages;
    if(!Array.isArray(d.match) || !d.match.length) errs.push(`${at}: match must list the words a source line uses for this deck`);
    else d.match.forEach((m, i) => {
      if(typeof m !== 'string' || m.trim().length < 2) errs.push(`${at}: match ${i + 1} must be text of at least 2 characters`);
      else {
        plain(m, `${at}, match ${i + 1}`);
        const k = m.trim().toLowerCase();
        if(seenMatch[k] && seenMatch[k] !== id) errs.push(`${at}: match "${m}" is also a match of deck "${seenMatch[k]}"`);
        seenMatch[k] = id;
      }
    });
    if(d.titles !== undefined){
      if(!isObj(d.titles)) errs.push(`${at}: titles must be an object of page number -> title`);
      else for(const [p, t] of Object.entries(d.titles)){
        if(!/^[1-9][0-9]{0,2}$/.test(p) || (okPages && +p > d.pages)) errs.push(`${at}: titles "${p}" is not a page of the deck (1 to ${okPages ? d.pages : '?'})`);
        if(!str(t)) errs.push(`${at}: the title of page ${p} is empty`); else plain(t, `${at}, title of page ${p}`);
      }
    }
  }
}
/* a match string found as whole words inside another deck's ("Absorption" in "Absorption I"):
   a source line that names the longer names both decks. "Lecture 1" inside "Lecture 13" is not
   whole words, and is allowed. */
if(hasDecks && isObj(SLIDE_DECKS)){
  const all = [], AN = /[a-z0-9]/;
  for(const [id, d] of Object.entries(SLIDE_DECKS)) if(isObj(d) && Array.isArray(d.match)) d.match.forEach(m => { if(typeof m === 'string' && m.trim().length >= 2) all.push({k: m.trim().toLowerCase(), m: m.trim(), id}); });
  const inside = (a, b) => { for(let i = b.indexOf(a); i >= 0; i = b.indexOf(a, i + 1)) if(!(i > 0 && AN.test(b[i - 1])) && !(i + a.length < b.length && AN.test(b[i + a.length]))) return true; return false; };
  for(const x of all) for(const y of all){
    if(x.id === y.id || x.k === y.k || x.k.length >= y.k.length) continue;   // the same string twice is refused above
    if(inside(x.k, y.k)) errs.push(`SLIDE_DECKS "${x.id}": match "${x.m}" is found inside match "${y.m}" of deck "${y.id}", so a source line naming "${y.m}" would name both decks`);
  }
}
if(hasEx){
  if(!hasDecks) throw new Error('slide-viewer: SLIDE_EXPLAIN is given but SLIDE_DECKS is not, so its entries name decks that do not exist');
  if(!isObj(SLIDE_EXPLAIN)) throw new Error('slide-viewer: SLIDE_EXPLAIN must be an object of "<deckId>/<page>" -> entry');
  for(const [key, e] of Object.entries(SLIDE_EXPLAIN)){
    const at = `SLIDE_EXPLAIN "${key}"`;
    const m = /^([A-Za-z0-9_-]+)\/([1-9][0-9]{0,2})$/.exec(key);
    if(!m) errs.push(`${at}: a key is "<deckId>/<page>", for example "L13/30"`);
    else if(!isObj(SLIDE_DECKS) || !SLIDE_DECKS[m[1]]) errs.push(`${at}: no deck "${m[1]}" in SLIDE_DECKS`);
    else if(!(+m[2] <= SLIDE_DECKS[m[1]].pages)) errs.push(`${at}: page ${m[2]} is outside the deck (${SLIDE_DECKS[m[1]].pages} pages)`);
    if(!isObj(e)){ errs.push(`${at} must be an object`); continue; }
    explained++;
    only(e, ['title', 'lines', 'said', 'cite'], at);
    if(!str(e.title)) errs.push(`${at}: title is missing`); else plain(e.title, at);
    if(!Array.isArray(e.lines) || !e.lines.length) errs.push(`${at}: lines must list at least one point`);
    else e.lines.forEach((l, i) => { if(!str(l)) errs.push(`${at}: line ${i + 1} is empty`); else plain(l, `${at}, line ${i + 1}`); });
    ['said', 'cite'].forEach(k => { if(e[k] !== undefined){ if(!str(e[k])) errs.push(`${at}: ${k}, when given, must be text`); else plain(e[k], `${at}, ${k}`); } });
  }
}
if(errs.length) throw new Error(errs.slice(0, 6).join('; ') + (errs.length > 6 ? ` (and ${errs.length - 6} more)` : ''));
STEP = {decks, pages, explained};
