/* ==========================================================================
   explain-it: an Explain it step at the end of a guide section.

   For each EXPLAIN_IT entry, a block is put at the end of the guide section
   whose id it names (X.reading, while the Guides tab is the one drawn), with:
     - Explain it cards (kind "explain") and Connect two ideas cards (kind
       "connect"): the question; Reveal, which shows the model answer, the parts
       to tick and Forgot / Partly / Knew; Learn it first, which shows the answer
       and its parts, then "Hide them and ask me again" puts the question back
       with a line saying the points are hidden again; "Hide and try again"
       after a reveal;
     - a line counting the ratings of the block's cards;
     - with OPT.chrome, a button that copies a starter line for Claude in Chrome
       (shown under it);
     - with OPT.voice, a button that copies a prompt for the course's Claude
       project, built from the cards rated Forgot or Partly or not yet rated and
       the parts not ticked (shown under it, in a closed details).
   The student answers out loud or in their head: nothing is typed. The model
   answer, not a list of facts, answers the question (Louis, 2026-12-16: a card
   that only lists facts "feels like it's just giving a fact").
   Nothing is stored: the state of a card is in the page (data-mode,
   data-rating, the boxes) and goes when the Guides tab is drawn again. A copy
   the browser refuses, or that gets no answer within 1.5 s, selects the text and
   says to press and hold it.
   ========================================================================== */
const XI = EXPLAIN_IT;
const XI_BY = Object.fromEntries(XI.map(e => [e.section, e]));
const xe = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const XI_PROJECT = OPT.project ? `your ${OPT.project} Claude project` : 'this course\'s Claude project';
const XI_COURSE = (typeof COURSE !== 'undefined' && COURSE.title) || '';

function xiCard(e, c, k){
  const kind = c.kind === 'connect' ? 'Connect' : 'Question';
  const of = e.cards.filter(x => x.kind === c.kind), at = of.indexOf(c) + 1;
  const pts = c.pts.map((p, j) => `<label class="xi-pt"><input type="checkbox" data-xi-tick="${j}"><span>${xe(p[0])} <i>${xe(p[1])}</i></span></label>`).join('');
  const read = c.pts.map(p => `<div class="xi-pt xi-read"><span>${xe(p[0])} <i>${xe(p[1])}</i></span></div>`).join('');
  return `<div class="xi-card" data-xi-card="${k}" data-mode="ask">
<div class="xi-top"><span>${kind} ${at} of ${of.length}</span><b class="xi-badge"></b></div>
<p class="xi-q">${xe(c.q)}</p>
<div class="xi-ask"><p class="xi-again">The answer is hidden again. Say it from memory now.</p>
<div class="xi-btns"><button type="button" class="xi-main" data-xi="reveal">Reveal</button><button type="button" data-xi="learn">Learn it first</button></div></div>
<div class="xi-learn"><p class="xi-h" tabindex="-1">Read this answer once</p><div class="xi-ans">${xe(c.ans)}</div><p class="xi-h" tabindex="-1">The parts to remember</p>${read}
<div class="xi-btns"><button type="button" class="xi-main" data-xi="hide">Hide them and ask me again</button></div></div>
<div class="xi-shown"><p class="xi-h" tabindex="-1">A full answer</p><div class="xi-ans">${xe(c.ans)}</div><p class="xi-h" tabindex="-1">Tick each part your answer had</p>${pts}
${c.note ? `<p class="xi-note">${xe(c.note)}</p>` : ''}
<p class="xi-h" tabindex="-1">How did it go?</p>
<div class="xi-rate"><button type="button" data-xi-rate="Forgot" aria-pressed="false">Forgot</button><button type="button" data-xi-rate="Partly" aria-pressed="false">Partly</button><button type="button" data-xi-rate="Knew" aria-pressed="false">Knew</button></div>
<div class="xi-btns"><button type="button" class="xi-link" data-xi="again">Hide and try again</button></div></div>
</div>`;
}

function xiChrome(e){
  return `Read this guide page. Walk me through ${e.title} one point at a time, then ask me to explain it back to you. If my explanation is vague, incomplete, or wrong, keep asking questions until I can explain it clearly. Check me against the Explain it answers on this page, and tell me the slide for anything I miss.`;
}

function xiBlock(e){
  const ex = e.cards.map((c, k) => [c, k]).filter(([c]) => c.kind === 'explain');
  const co = e.cards.map((c, k) => [c, k]).filter(([c]) => c.kind === 'connect');
  const part = (list, h, line) => list.length ? `<h5 class="xi-sec">${h}</h5><p class="xi-sub">${line}</p>` + list.map(([c, k]) => xiCard(e, c, k)).join('') : '';
  const chrome = OPT.chrome ? `<div class="xi-claude"><p class="xi-top"><span>On a computer, in Chrome</span></p><p class="xi-ct">Claude in Chrome walkthrough</p>
<p class="xi-sub">Keep this page open in Chrome and open Claude in the side panel. Paste this line there: Claude reads the page, walks you through ${xe(e.title)} and has you explain it back.</p>
<div class="xi-btns"><button type="button" class="xi-main" data-xi="copy-chrome">Copy starter for Claude in Chrome</button><span class="xi-copied" aria-live="polite"></span></div>
<pre class="xi-text" data-xi-text="chrome">${xe(xiChrome(e))}</pre></div>` : '';
  const voice = OPT.voice ? `<div class="xi-claude"><p class="xi-top"><span>On your phone or computer</span></p><p class="xi-ct">Voice in ${xe(XI_PROJECT)}</p>
<p class="xi-sub">This copies a prompt built from the cards you rated Forgot or Partly, or have not rated, and the parts you did not tick. Paste it into ${xe(XI_PROJECT)} and answer out loud with voice mode; there Claude checks you against the slides and transcripts.</p>
<div class="xi-btns"><button type="button" class="xi-main" data-xi="copy-voice">Copy prompt for ${xe(XI_PROJECT)}</button><span class="xi-copied" aria-live="polite"></span></div>
<details><summary>See what the button copies</summary><pre class="xi-text" data-xi-text="voice"></pre></details></div>` : '';
  const claude = chrome || voice ? `<h5 class="xi-sec">Talk it through with Claude</h5>${chrome}${voice}` : '';
  return `<div class="xi" data-xi-block="${xe(e.section)}">
<h4 class="xi-title">Explain it: ${xe(e.title)}</h4>
<p class="xi-sub">Answer each question out loud or in your head, then tap Reveal. Don't know it yet? Tap Learn it first.</p>
${part(ex, 'Explain it cards', 'One question at a time.')}${part(co, 'Connect two ideas', 'Two facts from this section. Say how they link.')}
<p class="xi-tally" aria-live="polite"></p>
${claude}</div>`;
}

/* the block goes before the closing tag of its section; a section id that is not in the
   HTML adds nothing */
function xiInsert(html){
  let out = String(html);
  for(const e of XI){
    const m = new RegExp(`<section\\b[^>]*\\sid="${e.section}"[^>]*>`).exec(out);
    if(!m) continue;
    const end = out.indexOf('</section>', m.index + m[0].length);
    if(end < 0) continue;
    out = out.slice(0, end) + xiBlock(e) + out.slice(end);
  }
  return out;
}
X.reading(html => (typeof VIEW !== 'undefined' && VIEW === 'guide') ? xiInsert(html) : html);

function xiPrompt(block){
  const e = XI_BY[block.dataset.xiBlock];
  const weak = [...block.querySelectorAll('.xi-card')].map(el => {
    const c = e.cards[+el.dataset.xiCard], r = el.dataset.rating || '';
    if(r === 'Knew') return null;
    const ticks = [...el.querySelectorAll('[data-xi-tick]')].map(b => b.checked);
    const missed = c.pts.filter((p, j) => !ticks[j]).map(p => `  - ${p[0]} ${p[1]}`);
    return `- ${c.q} (${r || 'not tried'})\n` + (missed.length ? '  Points I missed:\n' + missed.join('\n') : '  Points I missed: none');
  }).filter(Boolean);
  return 'Ask me to teach this material to you. If my explanation is vague, incomplete, or wrong, keep asking questions until I can explain it clearly.\n\n' +
    `Topic: ${e.title}\n` + (XI_COURSE ? `Course: ${XI_COURSE}\n` : '') + `Where it is: ${e.where}\n\n` +
    'How to run it:\n' +
    '- Use only the slides and lecture transcripts in this project as the answer key. When my answer disagrees with them, ask me about it and name the slide.\n' +
    '- Ask one question at a time, as a classmate who has not studied this would, and do not give me the answer.\n' +
    '- I may answer by voice, so keep each question short.\n' +
    '- Start with the questions below. When I can explain each one clearly, tell me which points I still left out and the slide for each.\n\n' +
    'Questions I had trouble with on my drill site:\n' + (weak.length ? weak.join('\n') : `- none, quiz me on all of ${e.title}`);
}

function xiUpdate(block){
  const cards = [...block.querySelectorAll('.xi-card')];
  const n = r => cards.filter(c => c.dataset.rating === r).length;
  const rated = n('Forgot') + n('Partly') + n('Knew');
  const t = block.querySelector('.xi-tally');
  if(t) t.textContent = rated ? `Knew ${n('Knew')}, Partly ${n('Partly')}, Forgot ${n('Forgot')} of ${cards.length} cards` : '';
  const v = block.querySelector('[data-xi-text="voice"]');
  if(v) v.textContent = xiPrompt(block);
}

function xiReset(card, mode, again){
  card.dataset.mode = mode;
  card.dataset.again = again ? '1' : '';
  delete card.dataset.rating;
  card.querySelectorAll('[data-xi-tick]').forEach(b => { b.checked = false; b.closest('.xi-pt').classList.remove('xi-on'); });
  card.querySelectorAll('[data-xi-rate]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  const badge = card.querySelector('.xi-badge');
  if(badge){ badge.textContent = again ? 'Learned once' : ''; delete badge.dataset.r; }
}

function xiCopy(btn, text, pre){
  const say = m => { const s = btn.parentElement.querySelector('.xi-copied'); if(s) s.textContent = m; };
  const fallback = () => {
    if(pre){ const d = pre.closest('details'); if(d) d.open = true;
      try { const r = document.createRange(); r.selectNodeContents(pre); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch(e){} }
    say('Copy was blocked. The text below is selected: press and hold it to copy.');
  };
  let done = false;
  const once = f => () => { if(done) return; done = true; f(); };
  const ok = () => { if(done) say('Copied.'); else once(() => say('Copied.'))(); }, no = once(fallback);
  try {
    if(!navigator.clipboard || !navigator.clipboard.writeText) return no();
    setTimeout(no, 1500);   // a copy that never settles falls back too
    navigator.clipboard.writeText(text).then(ok, no);
  } catch(e){ no(); }
}

function xiClick(ev){
  const b = ev.target.closest('button');
  if(!b) return;
  const block = b.closest('.xi'), card = b.closest('.xi-card');
  if(!block) return;
  const act = b.dataset.xi, rate = b.dataset.xiRate;
  if(card && act === 'reveal') card.dataset.mode = 'shown';
  else if(card && act === 'learn') card.dataset.mode = 'learn';
  else if(card && act === 'hide') xiReset(card, 'ask', true);
  else if(card && act === 'again') xiReset(card, 'ask', false);
  else if(card && rate){
    card.dataset.rating = rate;
    card.querySelectorAll('[data-xi-rate]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const badge = card.querySelector('.xi-badge');
    if(badge){ badge.textContent = rate; badge.dataset.r = rate; }
  }
  else if(act === 'copy-chrome'){ const e = XI_BY[block.dataset.xiBlock]; xiCopy(b, xiChrome(e), block.querySelector('[data-xi-text="chrome"]')); }
  else if(act === 'copy-voice'){ xiUpdate(block); xiCopy(b, xiPrompt(block), block.querySelector('[data-xi-text="voice"]')); }
  else return;
  /* the pressed button is hidden by the change, so the focus moves to what replaced it */
  if(card && (act === 'reveal' || act === 'learn')){ const f = card.querySelector(act === 'reveal' ? '.xi-shown .xi-h' : '.xi-learn .xi-h'); if(f) try { f.focus({preventScroll: true}); f.scrollIntoView({block: 'nearest'}); } catch(e){} }
  if(card && (act === 'hide' || act === 'again')){ const f = card.querySelector('[data-xi="reveal"]'); if(f) try { f.focus({preventScroll: true}); } catch(e){} }
  xiUpdate(block);
}

X.rendered((pane, view) => {
  if(view !== 'guide') return;
  if(!pane.__xiWired){ pane.__xiWired = true;
    pane.addEventListener('click', xiClick);
    pane.addEventListener('change', ev => { const b = ev.target.closest('.xi'); if(!b || !ev.target.matches('[data-xi-tick]')) return;
      ev.target.closest('.xi-pt').classList.toggle('xi-on', ev.target.checked); xiUpdate(b); });
  }
  pane.querySelectorAll('.xi').forEach(xiUpdate);
});

X.api({sections: XI.map(e => e.section), prompt: xiPrompt, chrome: xiChrome});
