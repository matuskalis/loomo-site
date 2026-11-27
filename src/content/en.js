// All copy. Every factual sentence is traced to the public README of matuskalis/claude-deck
// (commit af1980c; renamed matuskalis/loomo, 27 Nov 2026) or a source file. Session and project names in the
// panels are invented.
export default {
  lang: 'en', locale: 'en', path: '/',
  site: { name: 'Loomo', theme: '#e3e7eb', repo: 'https://github.com/matuskalis/loomo', author: 'https://github.com/matuskalis', siteRepo: 'https://github.com/matuskalis/loomo-site' },
  meta: {
    title: 'Loomo: every Claude Code session in your menu bar',
    description: 'A native macOS menu bar app that shows every running Claude Code session, the tool it is in, its context, your plan limits and what today has cost. Open source, MIT.',
  },
  ui: { skip: 'Skip to content', newTab: 'opens in a new tab' },
  nav: [['#tabs', 'Tabs'], ['#records', 'Privacy'], ['#install', 'Install']],
  hero: {
    h1: 'Every Claude Code session, in the menu bar.',
    lead: 'Which tool each one is inside right now, how full its context window is, how close you are to your plan limits, and what today has cost.',
    primary: 'Build from source',
    secondary: 'View on GitHub',
    meta: 'Independent, open source · macOS 14+ · Swift 6.2 · no dependencies · MIT',
    stageLabel: 'The Loomo menu, rebuilt in the browser. Four sessions and two background jobs: one session waits for Bash approval, one job is blocked on a question, a notification says so.',
    note: 'Loomo (formerly Claude Deck), rebuilt in the browser. Sessions invented.',
  },
  tabs: {
    h2: 'Nothing scrolls, with three exceptions.',
    lead: 'Four tabs, one size. Sessions cap at six and jobs at two, with the overflow counted: hitting either cap means something is worth attending to, not that the panel is too small.',
    items: [
      ['Sessions', 'What is running, what is waiting on you, background jobs.'],
      ['Usage', 'Plan limits, Wi-Fi, what the machine is spending, today\'s tokens.'],
      ['Changelog', 'What changed in Claude Code, from the file it already keeps on disk.'],
      ['News', 'What changed across the other AI coding tools, summarised on demand.'],
    ],
    shapes: 'Changelog and News entries drawn as shapes.',
  },
  notify: {
    h2: 'It tells you when to look.',
    lead: 'A banner when a session finishes, blocks, or stops on an API error. The needs-you and finished banners carry a Focus button that takes you to the session\'s terminal window.',
    floor: 'Finished only fires after 10 seconds of work, so two-second replies do not produce banner noise.',
  },
  menubar: {
    h2: 'Colour is not available up there.',
    lead: 'macOS renders a status item as a template image, so state is carried by the symbol and a compact badge. Colour lives in the menu itself.',
    rows: [
      ['terminal', 'Sessions exist, none busy'],
      ['terminal-fill', 'Two sessions busy'],
      ['bubble', 'A session is blocked on a permission prompt'],
      ['bolt', 'A turn was killed by an API error'],
      ['pause', 'A background job is waiting on an answer'],
      ['wifi', 'The Wi-Fi association dropped'],
      ['triangle', 'A plan limit reached its critical band'],
    ],
  },
  records: {
    h2: 'Your prompts are read and thrown away.',
    lead: 'Hook payloads carry everything: your prompt, the full tool input and the tool result. Every hook goes through a spool that keeps three fields.',
    kept: [['session_id', 'to attribute the event to a row'], ['tool_name', 'the label on the row'], ['message', 'on Notification and StopFailure only']],
    test: 'A test pushes a payload containing an API token and a private path through the real helper and asserts that neither appears in what it wrote.',
    quote: 'Loomo never sends commands, answers questions, or approves tool use inside a Claude session on your behalf.',
  },
  machine: {
    h2: 'Memory is phys_footprint, not RSS.',
    lead: 'Activity Monitor\'s Memory column is the footprint. Reporting RSS meant reporting roughly half.',
    rss: ['RSS', '1.69 GB'], foot: ['Footprint', '3.78 GB'],
    note: 'Measured on the author\'s machine. Everything comes from proc_pid_rusage: one syscall per process, the same source Activity Monitor reads.',
  },
  install: {
    h2: 'Built from source, on purpose.',
    lead: 'There is no signed download, and there will not be one. You build it locally, so the bundle carries no quarantine attribute and Gatekeeper does not stand in the way.',
    code: ['git clone https://github.com/matuskalis/loomo', 'cd loomo', 'make install'],
    after: 'make install builds the app and copies Loomo.app to ~/Applications. Open it, then press Install hooks in the menu: a permission prompt changes nothing on disk, so a hook is the only signal. Loomo (formerly Claude Deck) is built from source; the last tagged release is still v1.11.0.',
    copy: 'Copy', copied: 'Copied',
  },
  cta: { h2: 'Read the source before you run it.', btn: 'Open the repository' },
  footer: {
    licence: 'MIT licence', github: 'GitHub', siteSource: 'Site source', made: 'Made by', author: 'Matúš Kališ',
    independent: 'An independent open-source project. Not made by or affiliated with Anthropic.',
  },
  notFound: { title: 'Not found', h1: 'Nothing at this address.', text: 'The page may have moved.', back: 'Back to Loomo' },
};
