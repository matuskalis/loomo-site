// Loomo page. The signature: the rebuilt menu panel comes alive by itself on load (a session appears and
// blocks on a permission prompt, a tool name ticks, a context ring fills, a background job blocks on a question,
// a banner drops in). Reduced motion jumps straight to the final state. All names are invented.
import { icon } from '../icons.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 959px)').matches;
const fmt = s => (s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}m`);
const sev = p => (p >= 90 ? 'crit' : p >= 75 ? 'warn' : 'ok');
const parseTicks = s => { const m = s.match(/(?:(\d+)m)?(\d+)s/); return m ? (+(m[1] || 0)) * 60 + (+m[2]) : 0; };

// Real iOS Safari mis-resolves 100cqw inside transform and the panel collapses to a sliver: scale by the measured box.
const fitRO = new ResizeObserver(es => { for (const e of es) e.target.style.setProperty('--fit', String(e.target.clientWidth / 480)); });
for (const f of $$('.fit')) fitRO.observe(f);
signature($('[data-deck]'), $('.stage'));
reveals();
menubarCycle();
copyButton();

function signature(deck, stage) {
  if (!deck) return;
  const row = id => $(`[data-s="${id}"]`, deck);
  const pillEl = k => $(`[data-pill="${k}"]`, deck);
  const mb = $('.stage .mb__item');
  const nbs = Object.fromEntries($$('.stage [data-nb]').map(n => [n.dataset.nb, n]));
  const job = $('[data-job="reindex"]', deck);
  const S = { atlas: { t: 228, tool: 'Read', busy: true }, kiln: { t: 52, tool: 'Write', busy: true }, tide: { t: 0, tool: 'Bash', busy: false } };
  let busy = 2, mbIcon = 'terminal-fill';

  const flash = el => { if (reduced) return; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); };
  const status = (id, text, tick = true) => { const el = $('.dk-st', row(id)); el.textContent = text; if (tick) flash(el); };
  const ring = (id, p) => {
    const r = row(id), s = sev(p), fg = $('.dk-ring__fg', r), pc = $('.dk-pc', r);
    fg.setAttribute('stroke-dasharray', `${p} 100`); fg.dataset.sev = s; pc.dataset.sev = s; pc.textContent = `${p}%`;
  };
  const show = el => { el.classList.remove('is-hidden', 'is-pending'); if (!reduced) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); } };
  const mbar = () => { mb.innerHTML = `${icon[mbIcon]}<span class="mb__badge">${busy ? busy + '·' : ''}82%</span>`; if (!reduced) { mb.classList.remove('pop'); void mb.offsetWidth; mb.classList.add('pop'); } };
  const wash = (el, kind) => { if (reduced) return; el.classList.remove('flash-crit', 'flash-warn'); void el.offsetWidth; el.classList.add('flash-' + kind); };
  // On the phone a banner drops over the panel top, then retracts so the rows under it stay readable.
  const banner = n => { n.classList.add('is-on'); if (phone) setTimeout(() => n.classList.add('is-gone'), 2600); };
  const setBusy = n => { busy = n; pillEl('busy').textContent = `${n} busy`; mbar(); };
  const fill = (a, b, ms) => {
    if (reduced) return ring('atlas', b);
    const t0 = performance.now();
    const f = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3; ring('atlas', Math.round(a + (b - a) * e)); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };

  const steps = [
    [700, () => { show(row('tide')); S.tide.busy = true; setBusy(3); }],
    [2000, () => { S.tide.busy = false; $('.dk-dot', row('tide')).dataset.state = 'wait'; status('tide', 'waiting: Bash approval'); wash(row('tide'), 'crit'); show(pillEl('waiting')); mbIcon = 'bubble'; setBusy(2); }],
    [2300, () => fill(61, 78, 1300)],
    [3500, () => {
      job.classList.add('is-blocked'); if (!reduced) job.classList.add('is-new');
      $('.dk-jdot', job).dataset.sev = 'warn';
      const st = $('.dk-jst', job); st.dataset.sev = 'warn'; st.textContent = 'blocked';
      wash(job, 'warn'); show(pillEl('blocked')); banner(nbs.blocked);
    }],
    [6400, () => { S.kiln.busy = false; $('.dk-dot', row('kiln')).dataset.state = 'idle'; status('kiln', 'idle'); setBusy(1); banner(nbs.done); }],
    [9400, () => { nbs.done.classList.add('is-gone'); setTimeout(() => { nbs.done.hidden = true; }, 600); }],
  ];

  if (reduced) { for (const [, go] of steps) go(); nbs.done.hidden = true; if (phone) nbs.blocked.hidden = true; return; }

  // Starts by itself: the first frame is the server-rendered panel, then the story plays out over about 6 s.
  const start = performance.now();
  const tools = ['Read', 'Grep', 'Read', 'Edit', 'Bash', 'Edit'];
  let i = 0, visible = true, last = start, toolI = 0, nextTool = 1500;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.05 }).observe(stage);
  const loop = now => {
    const t = now - start;
    while (i < steps.length && t >= steps[i][0]) steps[i++][1]();
    if (visible && !document.hidden) {
      if (now - last >= 1000) {
        last = now;
        for (const [id, s] of Object.entries(S)) if (s.busy) { s.t++; status(id, `${s.tool} ${fmt(s.t)}`, false); }
        for (const el of $$('.dk-tick', deck)) { el.dataset.t = String((+el.dataset.t || parseTicks(el.textContent)) + 1); el.textContent = fmt(+el.dataset.t); }
      }
      if (t >= nextTool) { nextTool = t + 2300; S.atlas.tool = tools[toolI = (toolI + 1) % tools.length]; status('atlas', `${S.atlas.tool} ${fmt(S.atlas.t)}`); }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Sections that animate once as they enter: tab meters fill, banners drop in, the payload loses its fields, the memory bars grow.
function reveals() {
  $$('[data-stack] .nb').forEach((n, i) => { n.style.transitionDelay = `${i * 140}ms`; });
  const targets = [...$$('.tab'), ...$$('[data-stack], [data-mem], [data-payload]')];
  if (reduced || !('IntersectionObserver' in window)) { targets.forEach(t => t.classList.add('is-in', 'is-cut')); return; }
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      const t = e.target;
      if (t.matches('[data-payload]')) setTimeout(() => t.classList.add('is-cut'), 500); else t.classList.add('is-in');
      io.unobserve(t);
    }
  }, { threshold: 0.3 });
  targets.forEach(t => io.observe(t));
}

// The big status item steps through the README's seven states while it is on screen.
function menubarCycle() {
  const item = $('[data-cycle]'), list = $('[data-cycle-list]');
  if (!item || reduced) return;
  const glyphs = $$('[data-g]', item), rows = $$('li', list), badge = $('[data-badge]', item);
  const badges = ['', '2', '', '', '', '', '82%'];
  let i = 1, on = false;
  new IntersectionObserver(es => { on = es[0].isIntersecting; }, { threshold: 0.3 }).observe(item);
  setInterval(() => {
    if (!on || document.hidden) return;
    i = (i + 1) % glyphs.length;
    glyphs.forEach((g, k) => g.classList.toggle('on', k === i));
    rows.forEach((r, k) => r.classList.toggle('on', k === i));
    badge.textContent = badges[i];
  }, 1700);
}

function copyButton() {
  const b = $('[data-copy]');
  if (!b) return;
  const label = $('span', b), text = label.textContent;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = b.dataset.done; } catch { label.textContent = text; }
    setTimeout(() => { label.textContent = text; }, 1800);
  });
}
