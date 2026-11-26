// Claude Deck landing page. head() keeps the plumbing (canonical, OG, optional noindex with NOINDEX=1);
// the menu panel is rebuilt in DOM from the app's own SwiftUI layout (Sources/ClaudeDeck/UI/*.swift on origin/main).
// All session, project and job names in the panels are invented.
import { icon } from './icons.mjs';

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const arrow = icon.arrow;
const ext = (c, href, text, cls = 'link') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${esc(text)}${arrow}<span class="vh"> (${esc(c.ui.newTab)})</span></a>`;

// The app icon: a graphite tile holding a deck of three session rows, each led by the app's severity colour.
let iconN = 0;
export const appIcon = (cls = 'appicon', id = `ig${++iconN}`) => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#30353c"/><stop offset="1" stop-color="#111417"/></linearGradient></defs><rect x="3" y="3" width="58" height="58" rx="15" fill="url(#${id})"/><rect x="11" y="14" width="42" height="10" rx="5" fill="#eef1f4"/><rect x="11" y="27" width="36" height="10" rx="5" fill="#eef1f4" opacity=".72"/><rect x="11" y="40" width="30" height="10" rx="5" fill="#eef1f4" opacity=".46"/><circle cx="16.5" cy="19" r="3" fill="#2fb57f"/><circle cx="16.5" cy="32" r="3" fill="#f2a21f"/><circle cx="16.5" cy="45" r="3" fill="#ef5048"/></svg>`;

function head(c, o, notFound = false) {
  const url = o.SITE + c.path;
  const ld = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Claude Deck', operatingSystem: 'macOS 14+', applicationCategory: 'DeveloperApplication', license: 'https://opensource.org/licenses/MIT', codeRepository: c.site.repo, author: { '@type': 'Person', name: 'Matúš Kališ', url: c.site.author } };
  return `<!doctype html>
<html lang="${c.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(notFound ? c.notFound.title + ' | Claude Deck' : c.meta.title)}</title>
${process.env.NOINDEX ? '<meta name="robots" content="noindex, nofollow">' : ''}
${notFound ? '' : `<meta name="description" content="${esc(c.meta.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(c.meta.title)}">
<meta property="og:description" content="${esc(c.meta.description)}">
<meta property="og:image" content="${o.SITE}/assets/og-en.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>`}
<meta name="theme-color" content="${c.site.theme}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${o.preload}
<script>document.documentElement.classList.add('js')</script>
<style>${o.css}</style>
</head>`;
}

function header(c) {
  return `<a class="skip" href="#main">${esc(c.ui.skip)}</a>
<header class="top" id="top"><div class="top__in">
  <a class="brand" href="${c.path}" aria-label="Claude Deck, home">${appIcon('brand__icon')}<span>Claude Deck</span></a>
  <nav class="nav" aria-label="Sections"><ul>${c.nav.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul></nav>
  ${ext(c, c.site.repo, 'GitHub', 'top__gh')}
</div></header>`;
}

/* ---------- The panel, in the app's own points (CSS unit --u). ---------- */
const sev = p => (p >= 90 ? 'crit' : p >= 75 ? 'warn' : 'ok');
const ring = p => `<svg class="dk-ring" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" class="dk-ring__bg"/><circle cx="8" cy="8" r="6.2" class="dk-ring__fg" data-sev="${sev(p)}" pathLength="100" stroke-dasharray="${p} 100" transform="rotate(-90 8 8)"/></svg>`;

// One SessionRow: dot, name, model tag, status, ring, percent; path and last prompt under it.
const row = s => `<div class="dk-row${s.hidden ? ' is-pending' : ''}" data-s="${s.id}"><span class="dk-dot" data-state="${s.state}"></span><div class="dk-rm"><div class="dk-l1"><span class="dk-name">${s.name}</span><span class="dk-tag">${s.model}</span><span class="dk-sp"></span><span class="dk-st">${s.status}</span>${ring(s.pc)}<span class="dk-pc" data-sev="${sev(s.pc)}">${s.pc}%</span></div><div class="dk-l2"><span class="dk-path">${s.path}</span><i class="dk-pr">“${s.prompt}”</i></div></div></div>`;

const SESSIONS = [
  { id: 'atlas', name: 'atlas-billing', model: 'opus', state: 'busy', status: 'Read 3m48s', pc: 61, path: '~/code/atlas/billing', prompt: 'split the invoice export into pages' },
  { id: 'kiln', name: 'kiln-docs', model: 'sonnet', state: 'busy', status: 'Write 52s', pc: 23, path: '~/code/kiln/docs', prompt: 'rewrite the quickstart for 2.0' },
  { id: 'sketch', name: 'sketchbook', model: 'sonnet', state: 'idle', status: 'idle', pc: 31, path: '~/play/sketchbook', prompt: 'make the grid snap to 8px' },
  { id: 'tide', name: 'tidepool-api', model: 'opus', state: 'busy', status: 'Bash 0s', pc: 12, path: '~/code/tidepool/api', prompt: 'add retries to the webhook sender', hidden: true },
];

const pill = (txt, s, key, hidden) => `<span class="dk-pill${hidden ? ' is-pending' : ''}" data-sev="${s}" data-pill="${key}">${txt}</span>`;
const panelHead = pills => `<div class="dk-head"><b>Claude Deck</b><span class="dk-ver">v1.11.0</span><span class="dk-sp"></span>${pills}</div>`;
const seg = on => `<div class="dk-seg">${['Sessions', 'Usage', 'Changelog', 'News'].map(t => `<span${t === on ? ' class="on"' : ''}>${t}</span>`).join('')}</div>`;
const btn = t => `<span class="dk-btn">${t}</span>`;

const sessionsBody = (live = true) => `<div class="dk-rows">${SESSIONS.map(s => row(live ? s : { ...s, hidden: false, state: s.id === 'tide' ? 'wait' : s.state, status: s.id === 'tide' ? 'waiting: Bash approval' : s.status })).join('')}</div>
<div class="dk-dorm">${icon.chevron}<span>7 dormant</span><span class="dk-q">idle over 12h</span><span class="dk-sp"></span>${btn('Quit all')}</div>
<div class="dk-hr"></div>
<div class="dk-jobs"><div class="dk-jh"><span>Background jobs</span><span class="dk-sp"></span><span class="dk-q">2</span></div>
<div class="dk-job${live ? '' : ' is-blocked'}" data-job="reindex"><div class="dk-j1"><span class="dk-jdot" data-sev="ok"></span><span class="dk-jname">nightly-reindex</span><span class="dk-sp"></span><span class="dk-jst" data-sev="ok">2 running</span><span class="dk-q">1.4M</span></div>
<div class="dk-jdetail">Rebuilding the search index, table by table</div>
<div class="dk-jq"><div class="dk-jqt">Found 3 tables without a primary key. Add one to each, or skip them?</div><div class="dk-jo">Add keys  ·  Skip them  ·  Stop here</div></div>
<div class="dk-fan">${icon.terminal}<span>psql reindex --verbose</span><span class="dk-sp"></span><span class="dk-tick">2m11s</span></div></div>
<div class="dk-job"><div class="dk-j1"><span class="dk-jdot" data-sev="ok"></span><span class="dk-jname">release-notes</span><span class="dk-sp"></span><span class="dk-jst" data-sev="ok">1 running</span><span class="dk-q">380k</span></div>
<div class="dk-fan">${icon.sparkle}<span>Summarise merged pull requests</span><span class="dk-sp"></span><span class="dk-tick">44s</span></div></div></div>
<div class="dk-fill"></div>
<div class="dk-hr"></div>
<div class="dk-launch"><b>Launch Claude in…</b><span class="dk-sp"></span>${btn('Browse folder…')}</div>`;

const panelFoot = `<div class="dk-hr"></div><div class="dk-foot"><div class="dk-l1"><span class="dk-ok">${icon.check}Hooks installed</span><span class="dk-sp"></span>${btn('Remove')}${btn('Reinstall')}</div>
<div class="dk-l1"><span class="dk-box"></span><span>Launch at login</span><span class="dk-sp"></span><span class="dk-q">Quit ⌘Q</span></div></div>`;

const heroPanel = () => `<div class="dk dk--hero" data-deck>${panelHead(pill('1 waiting', 'crit', 'waiting', true) + pill('1 blocked', 'warn', 'blocked', true) + pill('2 busy', 'warn', 'busy'))}${seg('Sessions')}<div class="dk-body">${sessionsBody()}</div>${panelFoot}</div>`;

/* Usage tab: plan limits, machine, today. Figures invented. */
const meter = (label, reset, p) => `<div class="dk-lim"><div class="dk-l1"><span>${label}</span><span class="dk-q">resets in ${reset}</span><span class="dk-sp"></span><span class="dk-pc" data-sev="${sev(p)}">${p}%</span></div><div class="dk-meter"><span data-sev="${sev(p)}" style="--p:${p}%"></span></div></div>`;
const usageBody = `<div class="dk-sec"><div class="dk-l1"><b>Plan limits</b><span class="dk-sp"></span><span class="dk-wifi"><i></i><i></i><i></i><i></i></span><span class="dk-q">good · 162 Mbps</span></div>
${meter('Session', '4h02m', 24)}${meter('Weekly', '61h05m', 82)}<div class="dk-q">on course to hit 100% Sat 03:04</div></div>
<div class="dk-hr"></div>
<div class="dk-sec"><div class="dk-l1"><b>Machine</b><span class="dk-sp"></span><span class="dk-q">atlas-billing busiest</span></div>
<div class="dk-mach"><span><em>CPU</em>38%</span><span><em>Memory</em>3.1 GB</span><span><em>~/.claude</em>1.2 GB</span><span><em>Free</em>412 GB</span></div></div>
<div class="dk-hr"></div>
<div class="dk-sec"><div class="dk-l1"><b>Today</b><span class="dk-q">6 sessions · 1.2M tok · ~$4.10 est</span></div>
<div class="dk-l1"><b>Lifetime</b><span class="dk-q">239 sessions · 6.8B tok</span></div>
<svg class="dk-spark" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0 52 L43 40 L86 46 L129 22 L171 30 L214 12 L257 26 L300 8 L300 60 L0 60Z"/><path class="l" d="M0 52 L43 40 L86 46 L129 22 L171 30 L214 12 L257 26 L300 8"/></svg></div>`;

/* Changelog and News: their controls are the app's; their entries are drawn as shapes, never invented text. */
const slider = (title, cap, f) => `<div class="dk-sl"><div class="dk-l1"><span class="dk-q2">${title}</span><span class="dk-sp"></span><span>${cap}</span></div><div class="dk-track"><span style="--p:${f}%"></span><i style="--p:${f}%"></i></div></div>`;
const bars = (n, w) => Array.from({ length: n }, (_, i) => `<span class="dk-bar" style="--w:${w[i % w.length]}%"></span>`).join('');
const changelogBody = `<div class="dk-sec">${slider('Detail', 'Highlights', 0)}${slider('How far back', 'to 2.1.220', 18)}</div><div class="dk-hr"></div>
<div class="dk-list">${[62, 48, 70, 40, 55, 66, 44].map((w, i) => `<div class="dk-li${i === 1 ? ' on' : ''}"><span class="dk-bar" style="--w:${w}%"></span>${i === 1 ? '<span class="dk-tag">yours</span>' : ''}<span class="dk-sp"></span><span class="dk-bar dk-bar--n"></span></div>`).join('')}</div><div class="dk-hr"></div>
<div class="dk-sec dk-detail">${bars(6, [92, 78, 88, 60, 84, 52])}</div>`;
const newsBody = `<div class="dk-sec">${slider('Detail', 'Balanced', 50)}${slider('How far back', '30 days', 30)}</div><div class="dk-hr"></div>
<div class="dk-list">${[70, 58, 64, 46].map((w, i) => `<div class="dk-li${i === 0 ? ' on' : ''}"><span class="dk-bar" style="--w:${w}%"></span><span class="dk-sp"></span><span class="dk-bar dk-bar--d"></span></div>`).join('')}</div><div class="dk-hr"></div>
<div class="dk-sec dk-detail">${bars(5, [94, 86, 90, 72, 40])}</div>
<div class="dk-fill"></div><div class="dk-hr"></div><div class="dk-launch"><span class="dk-q">last cost $0.88</span><span class="dk-sp"></span>${btn('Refresh')}</div>`;

const miniPanel = tab => {
  const body = { Sessions: sessionsBody(false), Usage: usageBody, Changelog: changelogBody, News: newsBody }[tab];
  const pills = tab === 'Sessions' ? pill('1 waiting', 'crit', 'w') + pill('1 blocked', 'warn', 'b') + pill('2 busy', 'warn', 'u') : '<span class="dk-q">4 idle</span>';
  return `<div class="dk dk--mini" data-tab="${tab}">${panelHead(pills)}${seg(tab)}<div class="dk-body">${body}</div></div>`;
};

/* macOS notification banners. Texts follow the README's notification table; names invented. */
const banner = (ic, title, body, key = '') => `<div class="nb"${key ? ` data-nb="${key}"` : ''}>${appIcon('nb__app')}<div class="nb__t"><div class="nb__top"><span>Claude Deck</span><span>now</span></div><div class="nb__title">${icon[ic]}<b>${title}</b></div>${body ? `<div class="nb__body">${body}</div>` : ''}</div></div>`;
const BANNERS = [
  ['pause', 'tidepool-api needs you', 'Claude needs your permission to run Bash'],
  ['check', 'kiln-docs finished', 'kiln'],
  ['triangle', 'atlas-billing stopped', 'Rate limit reached'],
  ['pause', 'nightly-reindex is blocked', 'Found 3 tables without a primary key. Add one to each, or skip them?'],
  ['terminal', 'atlas-billing is at 86% context', 'Compact it now rather than mid-task.'],
  ['triangle', 'Weekly usage at 80%', 'Resets in 2 days'],
  ['wifi', 'Wi-Fi dropped', 'Running sessions will fail their next request.'],
];

const menubar = (cls = '') => `<div class="mb ${cls}"><span class="mb__l"><b>Terminal</b><span>Shell</span><span>Edit</span><span>View</span><span>Window</span></span><span class="mb__r"><span class="mb__item is-open">${icon['terminal-fill']}<span class="mb__badge">2·82%</span></span><span class="mb__more">${icon.volume}${icon.bt}${icon.battery}${icon.search}</span>${icon.wifion}<span class="mb__clock">Tue 10:24</span></span></div>`;

function sections(c) {
  const h = c.hero;
  return `<section class="hero" aria-labelledby="h1">
  <div class="wrap hero__copy">
    <h1 id="h1">${esc(h.h1)}</h1>
    <div class="hero__side"><p class="lead">${esc(h.lead)}</p>
      <div class="hero__cta"><a class="btn" href="#install">${esc(h.primary)}</a>${ext(c, c.site.repo, h.secondary, 'btn btn--ghost')}</div>
      <p class="hero__meta">${esc(h.meta)}</p></div>
  </div>
  <div class="stage" role="img" aria-label="${esc(h.stageLabel)}">
    <div class="stage__ghost" aria-hidden="true"><span class="g1"></span><span class="g2"></span></div>
    <div class="stage__mb" aria-hidden="true">${menubar()}</div>
    <div class="stage__panel" aria-hidden="true"><div class="fit fit--hero">${heroPanel()}</div></div>
    <div class="stage__nbs" aria-hidden="true">${banner('pause', 'nightly-reindex is blocked', 'Found 3 tables without a primary key. Add one to each, or skip them?', 'blocked')}${banner('check', 'kiln-docs finished', 'kiln', 'done')}</div>
  </div>
  <div class="wrap"><p class="stage__note">${esc(h.note)}</p></div>
</section>

<section class="tabs" id="tabs" aria-labelledby="tabs-h"><div class="wrap">
  <h2 id="tabs-h">${esc(c.tabs.h2)}</h2><p class="sub">${esc(c.tabs.lead)}</p>
</div>
  <div class="tabs__row" tabindex="0" aria-label="The four tabs">${c.tabs.items.map(([t, d]) => `<figure class="tab"><div class="tab__shot" aria-hidden="true"><div class="fit fit--mini">${miniPanel(t)}</div></div><figcaption><b>${t}.</b> ${esc(d)}</figcaption></figure>`).join('')}</div>
  <div class="wrap"><p class="fine">${esc(c.tabs.shapes)}</p></div>
</section>

<section class="notify" aria-labelledby="notify-h"><div class="wrap notify__in">
  <div class="notify__copy"><h2 id="notify-h">${esc(c.notify.h2)}</h2><p class="sub">${esc(c.notify.lead)}</p><p class="fine">${esc(c.notify.floor)}</p></div>
  <div class="notify__stack" data-stack aria-hidden="true">${BANNERS.map(b => banner(...b)).join('')}</div>
</div></section>

<section class="mbar" aria-labelledby="mbar-h"><div class="wrap">
  <h2 id="mbar-h">${esc(c.menubar.h2)}</h2><p class="sub">${esc(c.menubar.lead)}</p>
  <div class="mbar__in">
    <div class="mbar__big" aria-hidden="true"><div class="mb mb--big"><span class="mb__l"><b>Terminal</b><span>Shell</span></span><span class="mb__r"><span class="mbar__item" data-cycle>${c.menubar.rows.map(([k], i) => `<span class="mbar__g${i === 1 ? ' on' : ''}" data-g="${i}">${icon[k]}</span>`).join('')}<span class="mbar__badge" data-badge>2</span></span>${icon.wifion}<span class="mb__clock">10:24</span></span></div></div>
    <ul class="mbar__list" data-cycle-list>${c.menubar.rows.map(([k, t], i) => `<li data-i="${i}"${i === 1 ? ' class="on"' : ''}>${icon[k]}<span>${esc(t)}</span></li>`).join('')}</ul>
  </div>
</div></section>

<section class="records" id="records" aria-labelledby="rec-h"><div class="wrap">
  <div class="records__in">
    <div class="records__copy"><h2 id="rec-h">${esc(c.records.h2)}</h2><p class="sub">${esc(c.records.lead)}</p><ul class="kept">${c.records.kept.map(([k, why]) => `<li><code>${k}</code><span>${esc(why)}</span></li>`).join('')}</ul></div>
    <pre class="payload" data-payload><code>{
  <span class="k">"session_id": "7f3c9e2a-…",</span>
  <span class="k">"tool_name": "Write",</span>
  <span class="x">"prompt": "rotate the staging token…",</span>
  <span class="x">"tool_input": {</span>
  <span class="x">  "file_path": "~/code/atlas/.env",</span>
  <span class="x">  "content": "API_TOKEN=•••••••••••"</span>
  <span class="x">},</span>
  <span class="x">"tool_response": "File written",</span>
  <span class="k">"message": "Claude needs your permission…"</span>
}</code></pre>
  </div>
  <p class="fine">${esc(c.records.test)}</p>
  <blockquote class="pledge"><p>${esc(c.records.quote)}</p></blockquote>
</div></section>

<section class="machine" aria-labelledby="mach-h"><div class="wrap">
  <h2 id="mach-h">${esc(c.machine.h2)}</h2><p class="sub">${esc(c.machine.lead)}</p>
  <div class="mem" data-mem>
    <div class="mem__row"><span class="mem__k">${c.machine.rss[0]}</span><span class="mem__bar"><span style="--v:${(1.69 / 4 * 100).toFixed(1)}%"></span></span><span class="mem__v">${c.machine.rss[1]}</span></div>
    <div class="mem__row mem__row--true"><span class="mem__k">${c.machine.foot[0]}</span><span class="mem__bar"><span style="--v:${(3.78 / 4 * 100).toFixed(1)}%"></span></span><span class="mem__v">${c.machine.foot[1]}</span></div>
  </div>
  <p class="fine">${esc(c.machine.note)}</p>
</div></section>

<section class="install" id="install" aria-labelledby="inst-h"><div class="wrap install__in">
  <div><h2 id="inst-h">${esc(c.install.h2)}</h2><p class="sub">${esc(c.install.lead)}</p></div>
  <div><div class="term"><div class="term__bar"><i></i><i></i><i></i><span class="sp"></span><button class="term__copy" type="button" data-copy="${esc(c.install.code.join('\n'))}" data-done="${esc(c.install.copied)}">${icon.copy}<span>${esc(c.install.copy)}</span></button></div><pre tabindex="0" aria-label="Install commands"><code>${c.install.code.map(l => `<span class="p">$ </span>${esc(l)}`).join('\n')}</code></pre></div>
  <p class="sub sub--after">${esc(c.install.after)}</p></div>
</div></section>

<section class="cta" aria-labelledby="cta-h"><div class="wrap"><div class="cta__card">
  ${appIcon('cta__icon')}<div class="cta__t"><h2 id="cta-h">${esc(c.cta.h2)}</h2>${ext(c, c.site.repo, c.cta.btn, 'btn')}</div>
</div></div></section>`;
}

function footer(c) {
  const f = c.footer;
  return `<footer class="foot"><div class="wrap foot__in">
  <a class="brand" href="#top">${appIcon('brand__icon')}<span>Claude Deck</span></a>
  <ul class="foot__links"><li>${ext(c, c.site.repo + '/blob/main/LICENSE', f.licence)}</li><li>${ext(c, c.site.repo, f.github)}</li><li>${ext(c, c.site.siteRepo, f.siteSource)}</li><li><span>${f.made}</span> ${ext(c, c.site.author, f.author)}</li></ul>
  <p class="foot__ind">${esc(f.independent)}</p>
</div></footer>`;
}

export const renderPage = (c, o) => `${head(c, o)}
<body>
${header(c)}
<main id="main">
${sections(c)}
</main>
${footer(c)}
<script type="module" src="${o.mainJs}"></script>
</body>
</html>
`;

export const render404 = (c, o) => `${head(c, o, true)}
<body>
${header(c)}
<main id="main" class="wrap nf"><h1>${esc(c.notFound.h1)}</h1><p>${esc(c.notFound.text)}</p><p><a class="btn" href="${c.path}">${esc(c.notFound.back)}</a></p></main>
${footer(c)}
</body>
</html>
`;
