/* ==========================================================================
   slide-viewer: slide citations that open the slide, after a question is answered.

   Ported from DEENT's course files (main fe463ba): slide_ui.js (slide links and the
   viewer, Louis 2026-11-13: "I added slides to exam 1, i was thinking we add them to
   where it says this slides and links them to the corresponding slide"),
   slide_peek_ui.js (the cited slide under an answer, Louis 2026-12-05: "Put the slide
   next to the question") and slide_explain_ui.js ("What this slide teaches", Louis
   2026-12-04). DEENT's own copy is catalogued as source-page-viewer v2-deent.

   Data, from a course file listed in course.js `files`:
     SLIDE_DECKS  = {<deckId>: {label, pages, match: [strings], titles: {"<page>": title}, omit: [pages]}}
     SLIDE_EXPLAIN = {"<deckId>/<page>": {title, lines: [...], said, cite}}   (optional)
   Pictures: deck/<deckId>/NN.webp beside the page (NN the page, two digits at least);
   a preview build (served at /preview/) reads them from the live site's folder (../).

   1. WHERE: in every view, each answer block (the element holding a question's source
      line, `.cite`: the drill after an answer, a finished paper's review, the other
      question types) has its option explanations (`.wtxt`), step and pair explanations
      (`.stepwhy`), concept box (`.teach`) and source line looked at. Nothing before an
      answer: the engine draws the source line only with the answer.
   2. WHICH DECK: from the source line (its words, without the professor's quotation and
      the source flag): each deck whose `match` string appears there (case ignored, not
      inside a longer word: "Absorption I" does not match "Absorption II"), the one named
      first in the line being the block's deck. A line that names no deck changes nothing
      in its block. A slide number written right after a deck's match string (in the same
      element, at most 40 characters on, with no sentence end or semicolon between: "Lecture
      13 (MCMet.pdf), slide 30") goes to that deck instead. A number written right after the
      name of another lecture that is no deck stays text: a match string with more letters
      or digits after it ("Absorption II", "Lecture 70"), or a "Lecture N" or "<file>.pdf"
      that no match string covers ("Lecture 12", "Other.pdf"), when it ends closer to the
      number than any deck's match string. A "Lecture N" or file name written right beside a
      deck's match string, with only a space, a bracket, a comma, a colon or a dash between
      ("Lecture 13 (MCMet.pdf)"), is taken as that deck's. An option's own label (the
      bold "A. ..." before its explanation), the professor's quotation and the source flag
      are not read for this.
   3. WHAT IS LINKED: "slide N", "Slide N", "slides N, M", "slides N–M" (any dash),
      "slides N and M". The first item becomes a control with its slide word ("slides 30–31"),
      every later item one of its own ("34"). A range opens at its first slide. A number
      outside the deck (0, or past `pages`) stays text, and so does a later list item
      followed by a unit ("slides 3, 9 days"). Never inside a button, link, figure or
      drawing, nor in a part that sits inside one. The control is an inline span with the role of a button (so the line wraps as
      written), reached with Tab and opened with Enter (pressed) or Space (let go); its name is its own text
      (a later item "3" is named "slide 3"), and its title says what it opens.
   4. THE CARD: under the source line, the picture of the first slide the source line links
      outside the professor's quotation (else in it, else the first the block links), "Slide
      N" and the slide's title; a tap opens it. A page in the deck's `omit` list shows no
      picture and asks for none.
   5. THE VIEWER: one modal <dialog>: deck label, "Slide N of P", the picture (fetched when
      shown; a message and Try again if it does not load), Previous and Next (off at the
      ends), "Open full size (new tab)", Close; with a SLIDE_EXPLAIN entry, "What this slide
      teaches" with its lines, "In class: ..." and "Source: ...". A page in `omit`: "Slide N is
      not shown here.", no picture asked for and no "Open full size"; Previous and Next go
      through it as through any page. Escape, Close or a tap on
      the dimmed page closes it, and focus goes back to the control that opened it. The left
      and right arrow keys page while it is open.

   Hooks: X.rendered only (no engine function is wrapped); a source line already done is
   skipped on later passes. Storage: none, and no request other than the slide pictures.
   ========================================================================== */
const SV_D = (typeof SLIDE_DECKS !== 'undefined' && SLIDE_DECKS && typeof SLIDE_DECKS === 'object') ? SLIDE_DECKS : null;
const SV_E = (typeof SLIDE_EXPLAIN !== 'undefined' && SLIDE_EXPLAIN && typeof SLIDE_EXPLAIN === 'object') ? SLIDE_EXPLAIN : {};
const SV_IDS = SV_D ? Object.keys(SV_D) : [];
const SV_BASE = (typeof BUILD !== 'undefined' && BUILD && BUILD.preview) ? '../' : '';
const svEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const svRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ---------------------------------------------------------------- parser */
const SV_DASH = '[\\u2010-\\u2015\\u2212-]';
const SV_NUM = '\\d{1,3}(?![\\d%]|:\\d|\\.\\d)';
const SV_RNG = SV_NUM + '(?:\\s?' + SV_DASH + '\\s?' + SV_NUM + ')?';
const SV_UNIT = '(?:%|mg|mcg|g|mL|ml|kg|cm|mm|nm|hours?|hrs?|h|days?|weeks?|months?|years?|minutes?|min|times|x|doses?|tablets?|patients?|questions?|points?|items?)';
const SV_LIST = SV_RNG + '(?:(?:\\s?,\\s?|,?\\s(?:and|or|&)\\s)' + SV_RNG + '(?!\\s?' + SV_UNIT + '\\b|\\s?' + SV_DASH + '\\s?\\d))*';
const SV_RE = new RegExp('(slides?)[\\s\\xa0]+(' + SV_LIST + ')', 'gi');
const SV_ITEM = new RegExp('(\\d{1,3})(?:\\s?' + SV_DASH + '\\s?(\\d{1,3}))?', 'g');
const SV_STOP = /[.!?](?:\s|$)|;/;      // a sentence end or a semicolon between a deck name and its number

/* each deck's match strings as one pattern: not inside a longer word, case ignored; and the
   same strings with more letters or digits after them ("Absorption II" for "Absorption I"),
   which name another lecture */
const SV_MATCH = {}, SV_NEAR = {};
let SV_LONGEST = 0;
SV_IDS.forEach(id => {
  const m = (SV_D[id].match || []).filter(s => typeof s === 'string' && s.trim());
  if(!m.length) return;
  m.forEach(s => { SV_LONGEST = Math.max(SV_LONGEST, s.trim().length); });
  const alt = m.map(s => svRx(s.trim())).sort((a, b) => b.length - a.length).join('|');
  SV_MATCH[id] = new RegExp('(?:^|[^A-Za-z0-9])(' + alt + ')(?![A-Za-z0-9])', 'gi');
  SV_NEAR[id] = new RegExp('(?:^|[^A-Za-z0-9])((?:' + alt + ')[A-Za-z0-9]+)', 'gi');
});
/* a lecture or a file named the way source lines name decks: "Lecture 12", "Other.pdf" */
const SV_GEN = /(?:^|[^A-Za-z0-9])(Lecture[\s\xa0]+\d+[A-Za-z0-9]*|[^\s()[\]{},;"']+\.pdf)(?![A-Za-z0-9])/gi;
const SV_JOIN = /^[\s\xa0]*[([,:\u2013\u2014-]?[\s\xa0]*$/;   // what may sit between a deck's match string and its file name
const SV_NEAR_GAP = 40;                 // how far before a number a deck's name still claims it
const SV_WIN = SV_NEAR_GAP + SV_LONGEST + 1 + 100;   // the text looked at before a number (100: a file name beside a match string)

/* the decks a source line names, in the order it first names them */
function svDecksIn(text){
  const t = String(text || ''), out = [];
  SV_IDS.forEach(id => {
    const re = SV_MATCH[id]; if(!re) return;
    re.lastIndex = 0;
    const m = re.exec(t);
    if(m) out.push({id, at: m.index + m[0].length - m[1].length});
  });
  return out.sort((a, b) => a.at - b.at).map(x => x.id);
}
/* every match of `re` in `t` as {s, e} (group 1's span) */
function svSpans(re, t){
  const out = [];
  let m;
  re.lastIndex = 0;
  while((m = re.exec(t))){
    const e = m.index + m[0].length;
    out.push({s: e - m[1].length, e});
    if(re.lastIndex === m.index) re.lastIndex++;
  }
  return out;
}
/* who claims a number written at the end of `before`: the deck whose name ends closest before
   it (40 characters at most, no sentence end or semicolon between) -> its id; another
   lecture's name ending closer than any deck's -> false (the number stays text); neither ->
   null (the block's deck). Only the last SV_WIN characters are read. */
function svNamedBefore(before){
  const t = before.length > SV_WIN ? before.slice(-SV_WIN) : before;
  const real = [], near = [];
  SV_IDS.forEach(id => {
    if(!SV_MATCH[id]) return;
    svSpans(SV_MATCH[id], t).forEach(x => real.push({s: x.s, e: x.e, id}));
    svSpans(SV_NEAR[id], t).forEach(x => near.push({e: x.e}));
  });
  const named = real.slice();
  svSpans(SV_GEN, t).forEach(g => {
    if(real.some(r => r.s < g.e && g.s < r.e)) return;              // part of a deck's match string ("Fixture Lecture 7")
    const by = real.find(r => (r.e <= g.s && SV_JOIN.test(t.slice(r.e, g.s))) || (g.e <= r.s && SV_JOIN.test(t.slice(g.e, r.s))));
    if(by) named.push({s: g.s, e: g.e, id: by.id});                 // "Lecture 13 (MCMet.pdf)": the deck's own file name
    else near.push({e: g.e});
  });
  const ok = e => { const gap = t.slice(e); return gap.length <= SV_NEAR_GAP && !SV_STOP.test(gap); };
  let best = null, end = -1;
  named.forEach(r => { if(r.e > end && ok(r.e)){ best = r.id; end = r.e; } });
  if(near.some(n => n.e > end && ok(n.e))) return false;
  return best;
}
const svPages = id => (SV_D[id] && SV_D[id].pages) || 0;
const svOmitted = (id, page) => !!(SV_D[id] && Array.isArray(SV_D[id].omit) && SV_D[id].omit.includes(page));   // a page the course does not show (no picture)
const svInDeck = (id, a, b) => a >= 1 && b >= a && b <= svPages(id);

/* scan(text, before, deck) -> [{s, e, deck, page, to}]: the parts of `text` that become
   controls. before: the element's text ahead of `text`; deck: the block's deck. lead: the
   first item of its "slides ..." (the one that carries the word). */
function svScan(text, before, deck){
  const links = [];
  let m;
  SV_RE.lastIndex = 0;
  while((m = SV_RE.exec(text))){
    if(/[A-Za-z0-9]/.test(text[m.index - 1] || '')) continue;      // "subslide 3", "xslides 3"
    const nb = svNamedBefore((before || '') + text.slice(0, m.index));
    if(nb === false) continue;                                      // right after another lecture's name
    const d = nb || deck;
    if(!d) continue;
    const ls = m.index + m[0].length - m[2].length;
    let it, first = true;
    SV_ITEM.lastIndex = 0;
    while((it = SV_ITEM.exec(m[2]))){
      const a = +it[1], b = it[2] === undefined ? a : +it[2];
      const s = ls + it.index, e = s + it[0].length;
      if(svInDeck(d, a, b)) links.push({s: first ? m.index : s, e, deck: d, page: a, to: b > a ? b : 0, lead: first});
      first = false;
    }
  }
  return links;
}

/* ------------------------------------------------------------- linkifier */
const SV_SKIP = 'button,a,svg,figure,script,style,code,input,select,textarea,label,summary,option,.sv-link,.sv-card,.cmpcell,.fgshow,[contenteditable]';
const SV_PARTS = '.wtxt,.stepwhy,.teach,.cite';
const SV_UNREAD = '.wtxt > b:first-child,.quote,.srcflag';   // text not read for the deck a number follows

function svTitle(id, page){
  const t = SV_D[id] && SV_D[id].titles && SV_D[id].titles[String(page)];
  if(typeof t === 'string' && t) return t;
  const e = SV_E[id + '/' + page];
  return e && typeof e.title === 'string' ? e.title : '';
}
const svSrc = (id, page) => SV_BASE + 'deck/' + encodeURIComponent(id) + '/' + String(page).padStart(2, '0') + '.webp';

function svLinkEl(text, l){
  const sp = document.createElement('span');
  sp.className = 'sv-link';
  sp.setAttribute('role', 'button');
  sp.setAttribute('tabindex', '0');
  sp.dataset.svDeck = l.deck; sp.dataset.svPage = String(l.page);
  if(l.to) sp.dataset.svTo = String(l.to);
  const t = svTitle(l.deck, l.page);
  sp.title = 'Open ' + SV_D[l.deck].label + ', slide ' + l.page + (t ? ': ' + t : '');
  sp.textContent = text;
  if(l.lead === false) sp.setAttribute('aria-label', (l.to ? 'slides ' : 'slide ') + text);   // "3" alone says nothing to a screen reader
  return sp;
}

/* one element (an explanation, the concept box, the source line): its text nodes in order */
function svLinkify(el, deck){
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let before = '', n;
  while((n = walk.nextNode())){
    const p = n.parentElement;
    if(!p || !p.closest(SV_SKIP)) nodes.push({n, before});           // never inside a button, link, figure ..., wherever it sits
    if(!(p && p.closest(SV_UNREAD) && el.contains(p.closest(SV_UNREAD)))) before += n.data;
  }
  let count = 0;
  nodes.forEach(({n, before}) => {
    const t = n.data, links = svScan(t, before, deck);
    if(!links.length) return;
    const f = document.createDocumentFragment();
    let at = 0;
    links.forEach(l => {
      if(l.s > at) f.appendChild(document.createTextNode(t.slice(at, l.s)));
      f.appendChild(svLinkEl(t.slice(l.s, l.e), l));
      at = l.e; count++;
    });
    if(at < t.length) f.appendChild(document.createTextNode(t.slice(at)));
    n.parentNode.replaceChild(f, n);
  });
  return count;
}

/* the source line's own words: without the professor's quotation and the source flag */
function svCiteText(cite){
  const c = cite.cloneNode(true);
  c.querySelectorAll('.quote,.srcflag,.sv-card').forEach(x => x.remove());
  return c.textContent || '';
}

function svCard(link){
  const id = link.dataset.svDeck, page = +link.dataset.svPage, t = svTitle(id, page);
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sv-card';
  b.dataset.svDeck = id; b.dataset.svPage = String(page);
  b.setAttribute('aria-label', 'Slide ' + page + (t ? ' ' + t : '') + ': open it in the viewer, ' + SV_D[id].label);   // starts with the words it shows
  const om = svOmitted(id, page);
  b.innerHTML = (om ? '' : `<img loading="lazy" decoding="async" alt="" src="${svEsc(svSrc(id, page))}">`) +
    `<span class="sv-card-t"><b>Slide ${page}</b>${t ? ' ' + svEsc(t) : ''}</span>`;
  if(om) b.classList.add('sv-noimg');
  else { const img = b.querySelector('img'); img.addEventListener('error', () => { b.classList.add('sv-noimg'); }, {once: true}); }
  return b;
}

const SV_DONE = typeof WeakSet === 'function' ? new WeakSet() : null;   // source lines already done
function svBlock(cite){
  if(SV_DONE && SV_DONE.has(cite)) return;
  const scope = cite.parentElement; if(!scope) return;
  if(SV_DONE) SV_DONE.add(cite);
  if(cite.closest(SV_SKIP)) return;
  const decks = svDecksIn(svCiteText(cite));
  if(!decks.length) return;                                         // the source line names no deck: nothing changes
  scope.querySelectorAll(SV_PARTS).forEach(el => {
    if(el.parentElement && el.parentElement.closest(SV_PARTS)) return;   // a part inside another is done with it
    if(el.closest(SV_SKIP)) return;                                 // a part inside a button, link, label ...
    svLinkify(el, decks[0]);
  });
  const next = cite.nextElementSibling;
  if(next && next.classList.contains('sv-card')) return;
  const inCite = [...cite.querySelectorAll('.sv-link')];
  const first = inCite.find(l => !l.closest('.quote')) || inCite[0] || scope.querySelector('.sv-link');
  if(first) cite.after(svCard(first));
}

/* ---------------------------------------------------------------- viewer */
const SV = {dlg: null, deck: null, page: 0, from: null, opener: null, overflow: null};

function svBuild(){
  const d = document.createElement('dialog');
  d.className = 'sv-dlg';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-labelledby', 'sv-deck');
  d.innerHTML = `<div class="sv-in">
<div class="sv-head"><div class="sv-hd"><h2 id="sv-deck" class="sv-deck"></h2><p class="sv-pos" aria-live="polite"></p></div>
<button type="button" class="btn ghost sv-x" data-sv="close">Close</button></div>
<p class="sv-note" hidden></p>
<div class="sv-pic"><img class="sv-img" alt="" loading="lazy" decoding="async">
<p class="sv-wait" hidden></p>
<p class="sv-err" role="alert" hidden>The picture of this slide did not load. Check the connection, then press Try again. <button type="button" class="btn ghost" data-sv="again">Try again</button></p></div>
<div class="sv-bar"><button type="button" class="btn ghost" data-sv="prev">\u25c2 Previous</button><button type="button" class="btn ghost" data-sv="next">Next \u25b8</button>
<a class="sv-full" target="_blank" rel="noopener">Open full size (new tab)</a></div>
<section class="sv-ex" hidden></section></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('[data-sv]') : null;
    if(t){ const a = t.dataset.sv; if(a === 'close') svClose(); else if(a === 'prev') svGo(-1); else if(a === 'next') svGo(1); else if(a === 'again') svDraw(true); return; }
    if(e.target === d) svClose();                                    // a tap on the dimmed page around the box
  });
  d.addEventListener('keydown', e => {
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if(e.target && e.target.closest && e.target.closest('input,textarea,select')) return;
    e.preventDefault(); svGo(e.key === 'ArrowLeft' ? -1 : 1);
  });
  d.addEventListener('close', svClosed);
  /* the browser's Escape closes a modal dialog itself; without one (the fallback) the key is ours */
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && d.classList.contains('sv-fb') && d.hasAttribute('open')){ e.preventDefault(); svClose(); }
  });
  const img = d.querySelector('.sv-img');
  img.addEventListener('load', () => { if(img.getAttribute('src')) svState(''); });
  img.addEventListener('error', () => { if(img.getAttribute('src')) svState('bad'); });
  return d;
}

/* the picture box: 'wait' while the picture loads, 'bad' when it did not load, '' shown.
   Focus is never left on something hidden: from Try again it goes to Close. */
function svState(s, line){
  const d = SV.dlg, q = sel => d.querySelector(sel), err = q('.sv-err');
  q('.sv-pic').className = 'sv-pic' + (s ? ' sv-is-' + s : '');
  if(line !== undefined) q('.sv-wait').textContent = line;
  q('.sv-wait').hidden = s !== 'wait';
  const onErr = err.contains(document.activeElement);
  err.hidden = s !== 'bad';
  if(onErr && s !== 'bad') { try { q('.sv-x').focus({preventScroll: true}); } catch(e){} }
}

function svExplain(box, id, page){
  const E = SV_E[id + '/' + page];
  if(!E || !Array.isArray(E.lines) || !E.lines.length){ box.innerHTML = ''; box.hidden = true; return; }
  box.innerHTML = `<h3 class="sv-ex-h">What this slide teaches${E.title ? ': <span class="sv-ex-t">' + svEsc(E.title) + '</span>' : ''}</h3>` +
    `<ul class="sv-ex-l">${E.lines.map(x => `<li>${svEsc(x)}</li>`).join('')}</ul>` +
    (E.said ? `<p class="sv-ex-s"><b>In class:</b> ${svEsc(E.said)}</p>` : '') +
    (E.cite ? `<p class="sv-ex-c">Source: ${svEsc(E.cite)}</p>` : '');
  box.hidden = false;
}

function svDraw(again){
  const d = SV.dlg, q = sel => d.querySelector(sel), k = SV_D[SV.deck], n = SV.page, t = svTitle(SV.deck, n);
  const src = svSrc(SV.deck, n) + (again ? '?r=' + Date.now() : '');
  q('.sv-deck').textContent = k.label;
  q('.sv-pos').textContent = 'Slide ' + n + ' of ' + k.pages + (t ? ': ' + t : '');
  const f = SV.from, note = q('.sv-note');
  const inRange = f && f.to && f.deck === SV.deck && n >= f.page && n <= f.to;
  note.textContent = inRange ? 'Cited: slides ' + f.page + '\u2013' + f.to + '.' : '';
  note.hidden = !inRange;
  const img = q('.sv-img');
  img.alt = k.label + ', slide ' + n + (t ? ': ' + t : '');
  const full = q('.sv-full');
  if(svOmitted(SV.deck, n)){                                         // a page the course does not show: no picture, no link to one
    img.removeAttribute('src');
    full.removeAttribute('href');
    full.hidden = true;
    svState('wait', 'Slide ' + n + ' is not shown here.');
  } else {
    full.href = svSrc(SV.deck, n);
    full.hidden = false;
    if(img.getAttribute('src') === src && img.complete && img.naturalWidth > 0) svState('');
    else { svState('wait', 'Loading slide ' + n + '\u2026'); img.src = src; }
  }
  svExplain(q('.sv-ex'), SV.deck, n);
  const pv = q('[data-sv=prev]'), nx = q('[data-sv=next]'), act = document.activeElement;
  pv.disabled = n <= 1;
  nx.disabled = n >= k.pages;
  if(d.open && (act === pv || act === nx) && act.disabled){
    const to = act === pv ? nx : pv;
    try { (to.disabled ? q('.sv-x') : to).focus({preventScroll: true}); } catch(e){}
  }
}

function svGo(dir){
  if(!SV.dlg || !SV.deck) return;
  const n = SV.page + dir;
  if(n < 1 || n > svPages(SV.deck)) return;
  SV.page = n; svDraw();
}

function svOpen(id, page, to, opener){
  if(!SV_D || !SV_D[id] || !(page >= 1 && page <= svPages(id))) return false;
  if(!SV.dlg) SV.dlg = svBuild();
  const d = SV.dlg;
  SV.deck = id; SV.page = page; SV.from = {deck: id, page, to: to || 0};
  if(!d.open){
    SV.opener = opener || document.activeElement;
    try { if(typeof d.showModal === 'function') d.showModal(); else { d.classList.add('sv-fb'); d.setAttribute('open', ''); } }
    catch(e){ d.classList.add('sv-fb'); d.setAttribute('open', ''); }
    // the page behind does not scroll; only where its scrollbar takes no room, so nothing moves sideways
    const r = document.documentElement;
    if(window.innerWidth - r.clientWidth <= 0){ SV.overflow = r.style.overflow; r.style.overflow = 'hidden'; }
  }
  svDraw();
  try { d.querySelector('.sv-x').focus({preventScroll: true}); } catch(e){}
  return true;
}

function svClose(){
  const d = SV.dlg; if(!d) return;
  if(typeof d.close === 'function' && d.open && !d.classList.contains('sv-fb')) d.close();
  else { d.removeAttribute('open'); d.classList.remove('sv-fb'); svClosed(); }
}

/* after the viewer closed (Close, Escape, a tap outside): focus back to the control that
   opened it, when it is still on the page */
function svClosed(){
  const d = SV.dlg; if(!d || d.open) return;
  if(SV.overflow !== null){ document.documentElement.style.overflow = SV.overflow; SV.overflow = null; }
  d.querySelector('.sv-img').removeAttribute('src');
  const o = SV.opener; SV.opener = null;
  if(o && o.isConnected && typeof o.focus === 'function' && o.getClientRects().length){ try { o.focus({preventScroll: true}); } catch(e){ o.focus(); } }
}

/* ------------------------------------------------------------------ hooks */
function svActivate(t){
  const el = t && t.closest ? t.closest('.sv-link,.sv-card') : null;
  if(!el) return false;
  return svOpen(el.dataset.svDeck, +el.dataset.svPage, +(el.dataset.svTo || 0), el);
}
if(SV_D && SV_IDS.length){
  X.rendered(pane => {
    if(!pane.__svWired){
      pane.__svWired = true;
      pane.addEventListener('click', e => { if(svActivate(e.target)) e.preventDefault(); });
      /* Enter opens on its press, Space when it is let go, as a button does; the press's default is stopped, so
         the page does not scroll and the key does not go on to press Close once focus is in the viewer */
      const onLink = e => e.target && e.target.classList && e.target.classList.contains('sv-link');
      const space = e => e.key === ' ' || e.key === 'Spacebar';
      pane.addEventListener('keydown', e => {
        if(!onLink(e) || (e.key !== 'Enter' && !space(e))) return;
        e.preventDefault();
        if(e.key === 'Enter' && !e.repeat) svActivate(e.target);
      });
      pane.addEventListener('keyup', e => { if(onLink(e) && space(e)){ e.preventDefault(); svActivate(e.target); } });
    }
    pane.querySelectorAll('.cite').forEach(svBlock);
  });
}

X.api({decks: SV_IDS.slice(), decksIn: svDecksIn, scan: svScan, open: svOpen, close: svClose});
