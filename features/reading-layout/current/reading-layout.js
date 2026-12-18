/* ==========================================================================
   READING LAYOUT IN GUIDES, TELL APART AND REFERENCE (feature module
   reading-layout v1)
   ==========================================================================
   Ported from DEENT's course files (read at DEENT `main` `0c6a19c`, 2026-12-18): tables_ui.js
   (cards for tables), prose_ui.js (long paragraphs as points), clean_ui.js
   section 4 (the "(T)" mark read as "said in lecture") and refsep_ui.js (space
   between sections). Louis asked for them in DEENT: "If the information results
   in a bunch of paragraph tables, always find a better layout" (2026-11-22,
   quoted in tables_ui.js and prose_ui.js); "I don't like excessive paragraph
   text" (2026-12-04, prose_ui.js). On 2026-12-18 he asked for Medicinal
   Chemistry to "update the wording and reading layout to match and improve like
   the sites like DEENT".

   What it does, in Guides, Tell apart and Reference only, to the tab's HTML
   before the core draws it (X.reading, while one of those three tabs is the one
   drawn), so the page has its final height when the core scrolls to a jump's
   target, puts Back's position back or the place after a reload:
   1. Tables (option `tables`). A table with a header row (its <thead>, or a
      first row of <th> cells) and no rowspan or colspan:
      - when a cell holds more than 140 characters and the table has 2 or more
        columns, it is drawn as one card per row at every width (.rl-cards):
        the first cell is the card's heading (when every first cell is at most
        90 characters, a row name; otherwise it is a tile like the others, so
        a two-column comparison stays side by side), every other cell a tile
        under its column heading, the tiles side by side where the page is wide enough
        (up to three to a row), one to a row on a phone; a last column called
        Slide, Slides, Source(s), Cite or Where, with short cells, is one small
        line at the foot;
        a column whose heading says trap, mix-up or mistake is tinted;
      - otherwise, when it has 4 or more columns, it is drawn as cards on a
        phone only (700 px and narrower; .rl-phone) and as a table elsewhere.
      A cell that holds only a dash, or nothing, is left out of a card (off
      screen, still in the table, so the cells after it keep their column
      headers for a screen reader). A column heading's subscript or
      superscript digits keep their place in the tile's label (-NH\u2082). The table's rows,
      cells, ids and order are its own; the table keeps its table semantics for
      screen readers (role="table", "row", "columnheader", "rowheader", "cell"),
      the header row stays in the page for them but is hidden on screen, and
      the label above each tile is drawn by the stylesheet with empty
      alternative text, so a screen reader reads the column header once.
   2. Long paragraphs (option `points`). A paragraph, list item or <dd> of more
      than `minChars` characters (default 180), with no block element, figure
      token or HTML comment inside and at least two sentences, has each sentence
      in a span of its own, drawn as a point on a thread (DEENT's default
      "Bullet points" layout); a card's tile is split the same way. The words
      are the same, in the same order, and so is the text: the space after a
      full stop stays at the end of its sentence; inline elements (bold, links,
      subscripts) move with the sentence they sit in. A full stop after an
      abbreviation (Dr., vs., e.g., i.e., a single letter) does not end a
      sentence, nor does the last stop of an ellipsis ("... Then", "\u2026 Then"),
      and one inside a number (2.5) is not followed by a space, so none of
      them splits. A stop, "?" or "!" inside a quotation does not split
      either: inside curly marks always, inside straight marks (") when the
      element holds an even number of them (an odd number means one is an
      inch mark or a stray, so straight marks are not read as quotations
      there). A point that opens with a short label ("Watch the
      wording: ...") shows the label in bold; a point after the first that
      continues the one before ("So ...") hangs on an arrow, one that sets
      against it ("But ...") on a two-way arrow, an example on "e.g.". A split
      <p> is a list for screen readers (role="list", its points
      role="listitem").
   3. "(T)" (option `tags`): the course's mark for a fact heard only in the
      lecture recording is shown as a small grey tag reading `tLabel` (default
      "said in lecture"); its text for a screen reader and a copy is
      "(said in lecture)". The mark stays: auto-captions garble drug names, so
      a transcript fact stays marked (Louis's rule); only its look changes.
      Headings and summaries keep "(T)" as written (they feed the core's jump
      list and exam-groups' row headers), and so does a figure token's caption
      ({{fig:key|... (T)}}, which the core turns into a figure after the
      modules).
   4. Space between sections (option `spacing`, in the stylesheet): a heading
      of the three tabs that starts a section and is not the first element of
      its container gets space and a rule above it. The core's objective
      guides (.gobj) already have a rule below each section, so their headings
      are first in their section and are left as they are.

   Never touched: anything inside explain-it's step (.xi), a nested table, a
   table inside a table, a <template>, <pre>, <code>, <button>, <summary>, an
   SVG, and the Settings export of the reading tabs (VIEW is Settings there).
   The tab's own HTML is returned unchanged, character for character, when the
   module changes nothing in it. Each element is handled once: a handled table
   carries .rl-cards or .rl-phone, a split element data-rl-pts, a tag .rl-t, so
   the same HTML handled twice is the same. The result for the last three HTMLs
   handled is kept in memory for the page (not stored), so drawing a tab again
   (a tab switch, a jump, Back) does not parse it again.

   Nothing is stored: no localStorage, no sessionStorage, no cookie. DEENT's
   Lines / Bullet points switch is not ported, because it stores the choice
   (new browser data waits for Louis's separate yes).
   ========================================================================== */
const RL_TABS = ['guide', 'tell', 'ref'];
const RL_MIN = (typeof OPT.minChars === 'number' && OPT.minChars > 0) ? OPT.minChars : 180;
const RL_WORDY = 140, RL_NAME = 90;
const RL_LABEL = String(OPT.tLabel || 'said in lecture');
const RL_HEADS = 'h1,h2,h3,h4,h5,h6';
// what a split element may not hold, and where nothing is split or tagged
const RL_BLOCK = 'p,ul,ol,dl,table,div,details,section,article,aside,pre,blockquote,figure,button,select,textarea,hr,' + RL_HEADS;
const RL_KEEP = '.xi,pre,code,kbd,script,style,textarea,button,summary,svg,math,template,figcaption,' + RL_HEADS;
const RL_SRC = /^(slides?|source|sources|cite|where)\b/i;
const RL_TRAP = /\btrap\b|mix-?ups?\b|mistakes?\b/i;
const RL_DASH = /^[\u2014\u2013-]$/;

/* ---------- sentences ---------- */
// a full stop, "?" or "!" (then a closing quote or bracket) and a space, before a capital letter, a number or an opening mark
const RL_END = /([.!?])(["\u201D')\]]?)(\s+)(?=[A-Z0-9\u201C"(\[])/g;
const RL_ABBR = /(?:^|[^A-Za-z.])(?:Dr|Mr|Ms|Mrs|Prof|vs|St|No|Fig|Figs|approx|cf|al|ca|Eq|Ref|Vol|pp)$/;
const RL_INITIAL = /(?:^|[^A-Za-z])[A-Za-z]$/;      // "e.g.", "i.e.", "U.S.", "B. burgdorferi"
// The quotation state before a piece of text: `c`, the curly quotation marks opened and not yet closed; `s`, whether a
// straight mark (") is open; `q`, whether straight marks count at all, which is when the element holds an even number of
// them (an odd number means one is an inch mark or a stray, so none of them is read as a quotation). A stop inside a
// quotation is not a sentence end, so a quoted passage stays in one point. A parenthesis that closes a sentence's aside,
// "(DME = ...).", stays with the sentence before it.
const rlQuotes = t => (String(t).match(/"/g) || []).length;
const rlState = (q, c) => ({c: c || 0, s: false, q: !!q});
const rlIn = st => st.c > 0 || (st.q && st.s);
function rlDepth(t, st){
  let c = st.c, s = st.s;
  for(const ch of t){ if(ch === '\u201C') c++; else if(ch === '\u201D' && c > 0) c--; else if(ch === '"' && st.q) s = !s; }
  return {c, s, q: st.q};
}
// where the sentences after the first start in `text`; `st` is the quotation state before it (a number: the curly marks
// open, with straight marks counted when `text` holds an even number of them)
function rlCuts(text, st){
  if(!st || typeof st !== 'object'){ const n = rlQuotes(text); st = rlState(n > 0 && n % 2 === 0, typeof st === 'number' ? st : 0); }
  const out = [];
  const re = new RegExp(RL_END.source, 'g');
  let m, d = st, last = 0;
  while((m = re.exec(text))){
    d = rlDepth(text.slice(last, m.index + m[1].length + m[2].length), d); last = m.index + m[1].length + m[2].length;
    if(rlIn(d)) continue;
    // the last stop of an ellipsis ("the 3 families ... 1, 2, 3") is not a sentence end
    if(m[1] === '.' && m.index > 0 && /[.\u2026]/.test(text[m.index - 1])) continue;
    const before = text.slice(Math.max(0, m.index - 8), m.index);
    if(m[1] === '.' && (RL_ABBR.test(before) || RL_INITIAL.test(before))) continue;
    const at = m.index + m[1].length + m[2].length + m[3].length, rest = text.slice(at);
    if(/^\((?!T\))[^()]*\)[.!?]?\s*$/.test(rest)) continue;
    out.push(at);   // the next sentence starts here
  }
  return out;
}

const RL_SO = /^(?:So|Therefore|Thus|Hence|As a result|This means|That is why|Because of this|Then)\b/;
const RL_BUT = /^(?:But|However|Unlike|In contrast|Although|Whereas|Yet|Instead)\b/;
const RL_EG = /^(?:For example|For instance|E\.g\.)/;
const RL_LEAD = /^(\s*)([A-Z][^.:;!?]{1,38}):(\s)/;
const RL_CUE = /\b(?:exam cue|on the exam|know this|stressed|tested)\b/i, RL_NOTCUE = /\b(?:not|un)\s?tested\b|\bnot on the exam\b/i;
// a point that continues, sets against or gives an example of the one before (DEENT 2026-12-05: points that "feel more connected")
function rlLink(g){
  const t = (g.textContent || '').trim().replace(/^\(T\)\s*/, '');
  if(RL_SO.test(t)) g.classList.add('rl-so'); else if(RL_BUT.test(t)) g.classList.add('rl-but'); else if(RL_EG.test(t)) g.classList.add('rl-eg');
}
// a point that opens with a short label ("Watch the wording: ...") shows it in bold; an exam cue gets its own colour
function rlLead(g){
  const f = g.firstChild;
  if(!f || f.nodeType !== 3) return;
  const m = RL_LEAD.exec(f.nodeValue); if(!m) return;
  const opens = (m[2].match(/[\u201C(\[]/g) || []).length, closes = (m[2].match(/[\u201D)\]]/g) || []).length;
  if(opens !== closes || rlQuotes(m[2]) % 2) return;   // a colon inside a quotation or a bracket is no label
  const doc = g.ownerDocument, b = doc.createElement('b');
  b.className = 'rl-lb'; b.textContent = m[2] + ':';
  const rest = f.nodeValue.slice(m[0].length - m[3].length);
  if(m[1]) g.insertBefore(doc.createTextNode(m[1]), f);
  g.insertBefore(b, f); f.nodeValue = rest;
  if(RL_CUE.test(m[2]) && !RL_NOTCUE.test(m[2])) g.classList.add('rl-cue');
}
function rlHasComment(el){
  const w = el.ownerDocument.createTreeWalker(el, 128 /* comments */, null);
  return !!w.nextNode();
}
// one element's sentences, each in a span of its own; true when it was split
function rlSplit(el){
  if(el.hasAttribute('data-rl-pts') || el.closest('.rl-s')) return false;
  const text = el.textContent || '';
  if(text.length <= RL_MIN || text.indexOf('{{fig:') >= 0) return false;
  if(el.querySelector(RL_BLOCK) || el.closest(RL_KEEP) || el.closest('table:not(.rl-cards)') || rlHasComment(el)) return false;
  // at least two sentences, found inside the text nodes (a stop at the end of a node is not one)
  const nq = rlQuotes(text), q0 = rlState(nq > 0 && nq % 2 === 0);
  let n = 0, d = q0;
  el.childNodes.forEach(c => { const t = c.nodeType === 3 ? c.nodeValue : (c.textContent || ''); if(c.nodeType === 3) n += rlCuts(t, d).length; d = rlDepth(t, d); });
  if(n < 1) return false;
  const doc = el.ownerDocument, groups = [];
  let cur = null;
  const start = () => { cur = doc.createElement('span'); cur.className = 'rl-s'; groups.push(cur); };
  start();
  d = q0;
  [...el.childNodes].forEach(c => {
    if(c.nodeType !== 3){ d = rlDepth(c.textContent || '', d); cur.appendChild(c); return; }
    const t = c.nodeValue, at = rlCuts(t, d);
    d = rlDepth(t, d);
    let from = 0;
    at.forEach(i => { cur.appendChild(doc.createTextNode(t.slice(from, i))); from = i; start(); });
    cur.appendChild(doc.createTextNode(t.slice(from)));
    c.remove();
  });
  const list = el.tagName === 'P';
  groups.forEach((g, i) => { rlLead(g); if(i) rlLink(g); if(list) g.setAttribute('role', 'listitem'); el.appendChild(g); });
  el.classList.add('rl-pts');
  el.setAttribute('data-rl-pts', String(groups.length));
  if(list) el.setAttribute('role', 'list');
  return true;
}

/* ---------- tables ---------- */
const rlText = el => (el.textContent || '').replace(/\s+/g, ' ').trim();
// a column heading as the text of its tiles' label: a subscript or superscript of digits and signs keeps its place in
// Unicode (-NH<sub>2</sub> reads "-NH\u2082", not "-NH2"); any other is read as plain text
const RL_SUB = {'0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084', '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089', '+': '\u208A', '-': '\u208B', '\u2212': '\u208B'};
const RL_SUP = {'0': '\u2070', '1': '\u00B9', '2': '\u00B2', '3': '\u00B3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '+': '\u207A', '-': '\u207B', '\u2212': '\u207B'};
function rlLabelText(cell){
  if(!cell.querySelector('sub, sup')) return rlText(cell);
  const c = cell.cloneNode(true);
  c.querySelectorAll('sub, sup').forEach(e => {
    const map = e.tagName === 'SUB' ? RL_SUB : RL_SUP, t = (e.textContent || '').trim();
    if(t && [...t].every(ch => map[ch])) e.textContent = [...t].map(ch => map[ch]).join('');
  });
  return rlText(c);
}
function rlTable(t){
  if(t.classList.contains('rl-cards') || t.classList.contains('rl-phone')) return false;
  if(t.closest(RL_KEEP) || (t.parentElement && t.parentElement.closest('table')) || t.querySelector('table')) return false;
  if(t.querySelector('[rowspan]:not([rowspan="1"]),[colspan]:not([colspan="1"])') || t.tFoot || t.caption) return false;
  const rows = [...t.rows];
  if(t.tHead && t.tHead.rows.length !== 1) return false;
  const head = t.tHead ? t.tHead.rows[0] : (rows.length && [...rows[0].cells].every(c => c.tagName === 'TH') ? rows[0] : null);
  if(!head) return false;
  // a column heading's "(T)" reads as the tag does, since the label above a tile is drawn by the stylesheet as text
  const labels = [...head.cells].map(c => { const l = c.getAttribute('data-short') || rlLabelText(c); return OPT.tags === false ? l : l.split('(T)').join('(' + RL_LABEL + ')'); });
  const body = rows.filter(r => r !== head);
  if(labels.length < 2 || !body.length || body.some(r => r.cells.length !== labels.length)) return false;
  const wordy = body.some(r => [...r.cells].some(c => rlText(c).length > RL_WORDY));
  if(!wordy && labels.length < 4) return false;
  // a first column of row names (each at most 90 characters) heads each card; a first column that is content like the
  // others ("Enzyme induction | Enzyme inhibition", side by side) is a tile like them
  const named = body.every(r => rlText(r.cells[0]).length <= RL_NAME);
  t.classList.add(wordy ? 'rl-cards' : 'rl-phone');
  t.setAttribute('role', 'table');
  [t.tHead, ...t.tBodies].forEach(g => { if(g) g.setAttribute('role', 'rowgroup'); });
  head.classList.add('rl-head'); head.setAttribute('role', 'row');
  [...head.cells].forEach(c => c.setAttribute('role', 'columnheader'));
  // the last column is the source line when its heading is a short "Slide(s)", "Source(s)", "Cite" or "Where" and its cells
  // are short ("Slide 36, within the liver ..." is a column of content)
  const last = labels.length - 1;
  const src = wordy && labels[last].length <= 20 && RL_SRC.test(labels[last]) && body.every(r => rlText(r.cells[last]).length <= 60) ? last : -1;
  body.forEach(r => {
    r.setAttribute('role', 'row');
    [...r.cells].forEach((c, i) => {
      if(i === 0 && named){ c.setAttribute('role', 'rowheader'); c.classList.add('rl-name'); return; }
      c.setAttribute('role', 'cell');
      if(labels[i]) c.setAttribute('data-rl-label', labels[i]);
      const tx = rlText(c);
      if(RL_DASH.test(tx) || (!tx && !c.querySelector('img,svg,figure,input,select,button'))) c.classList.add('rl-dash');
      if(!wordy) return;
      if(i === src) c.classList.add('rl-src');
      else if(RL_TRAP.test(labels[i])) c.classList.add('rl-trap');
      else c.classList.add('rl-c' + (1 + (named ? i - 1 : i) % 6));
    });
  });
  if(wordy) t.classList.add('rl-n' + Math.max(1, Math.min(3, labels.length - (named ? 1 : 0) - (src >= 0 ? 1 : 0))));
  return true;
}

/* ---------- "(T)" ---------- */
function rlTag(doc){
  const s = doc.createElement('span'), o = doc.createElement('span'), c = doc.createElement('span');
  s.className = 'rl-t'; o.className = c.className = 'rl-vh';
  o.textContent = '('; c.textContent = ')';
  s.appendChild(o); s.appendChild(doc.createTextNode(RL_LABEL)); s.appendChild(c);
  return s;
}
// the parts of a text node outside figure tokens ({{fig:key|caption}}, which the core turns into a figure after the
// modules: a tag inside a caption would break the token); `inFig` says whether a token opened in an earlier text node
// (a caption with a <sub> in it spans several nodes) is still open
function rlOutside(t, inFig){
  const parts = [];
  let i = 0;
  while(i < t.length){
    if(inFig){ const e = t.indexOf('}}', i); if(e < 0) return {parts, inFig: true}; i = e + 2; inFig = false; continue; }
    const o = t.indexOf('{{fig:', i);
    if(o < 0){ parts.push([i, t.length]); break; }
    if(o > i) parts.push([i, o]);
    i = o + 6; inFig = true;
  }
  return {parts, inFig};
}
function rlTags(root){
  const doc = root.ownerDocument || root, w = doc.createTreeWalker(root, 4 /* text */, null), hits = [];
  let n, inFig = false;
  while((n = w.nextNode())){
    const v = n.nodeValue;
    if(v.indexOf('(T)') < 0 && v.indexOf('{{') < 0 && !inFig) continue;
    const o = rlOutside(v, inFig);
    inFig = o.inFig;
    if(v.indexOf('(T)') < 0) continue;
    const p = n.parentElement;
    if(p && (p.closest(RL_KEEP) || p.closest('.rl-t'))) continue;
    if(o.parts.some(([a, b]) => v.slice(a, b).indexOf('(T)') >= 0)) hits.push([n, o.parts]);
  }
  hits.forEach(([t, parts]) => {
    const v = t.nodeValue, frag = doc.createDocumentFragment();
    let at = 0;
    const text = x => { if(x) frag.appendChild(doc.createTextNode(x)); };
    parts.forEach(([a, b]) => {
      text(v.slice(at, a));                      // a token, as written
      v.slice(a, b).split('(T)').forEach((x, i) => { if(i) frag.appendChild(rlTag(doc)); text(x); });
      at = b;
    });
    text(v.slice(at));
    t.parentNode.replaceChild(frag, t);
  });
  return hits.length;
}

/* ---------- the whole tab ---------- */
// the last few tabs handled, by their HTML: the core draws a tab again on each switch, jump and Back, and the same HTML
// gives the same result (the options are fixed for the page), so it is not parsed again
const RL_CACHE = new Map(), RL_KEEPN = 3;
function rlLayout(html){
  const src = String(html);
  if(RL_CACHE.has(src)){ const out = RL_CACHE.get(src); RL_CACHE.delete(src); RL_CACHE.set(src, out); return out; }
  const out = rlLayoutNow(src);
  RL_CACHE.set(src, out);
  if(RL_CACHE.size > RL_KEEPN) RL_CACHE.delete(RL_CACHE.keys().next().value);
  return out;
}
function rlLayoutNow(src){
  if(typeof document === 'undefined' || typeof document.createElement !== 'function') return src;
  const tpl = document.createElement('template');
  if(!tpl.content) return src;
  tpl.innerHTML = src;
  const root = tpl.content;
  let changed = 0;
  if(OPT.tables !== false) root.querySelectorAll('table').forEach(t => { if(rlTable(t)) changed++; });
  if(OPT.points !== false) root.querySelectorAll('p, li, dd, table.rl-cards td:not(.rl-name), table.rl-cards th:not(.rl-name):not([role="columnheader"])').forEach(el => { if(rlSplit(el)) changed++; });
  if(OPT.tags !== false) changed += rlTags(root);
  return changed ? tpl.innerHTML : src;
}
// the section spacing is in the stylesheet, under this class on the page
if(OPT.spacing !== false && typeof document !== 'undefined' && document.documentElement && document.documentElement.classList)
  document.documentElement.classList.add('rl-space');
X.reading(html => (typeof VIEW !== 'undefined' && RL_TABS.indexOf(VIEW) >= 0) ? rlLayout(html) : html);

// for the checks (test.js) and for other modules
X.api({layout: rlLayout, cuts: rlCuts, label: () => RL_LABEL, minChars: RL_MIN});
