// Runs the real browser scripts inside a sandbox with a fake page and a fake Supabase client.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function fakeElement() {
  const classes = new Set();
  return {
    value: '', textContent: '', innerHTML: '', style: {}, dataset: {}, disabled: false,
    classList: {
      add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c),
      toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
    },
    addEventListener() {}, focus() {}, querySelectorAll: () => [],
  };
}

// opts.sb: fake Supabase client, opts.hash: URL hash the page was opened with
function loadApp(files, { sb = {}, hash = '' } = {}) {
  const elements = {};
  const el = id => (elements[id] ??= fakeElement());
  const storage = new Map();
  const ctx = vm.createContext({
    console, URLSearchParams, Intl, setTimeout, clearTimeout,
    intervals: [],
    location: { hash, search: '', origin: 'https://example.test', pathname: '/TrackTrade/' },
    history: { replaceState() {} },
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) },
    document: {
      hidden: false, documentElement: { style: { setProperty() {} }, classList: fakeElement().classList },
      getElementById: el, querySelector: s => el(s), querySelectorAll: () => [], addEventListener() {},
    },
    supabase: { createClient: () => sb },
  });
  ctx.window = ctx;
  ctx.setInterval = fn => ctx.intervals.push(fn);   // recorded, never fired, so tests can exit
  for (const f of ['i18n', 'config', ...files]) {
    const code = fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8').replace(/^\uFEFF/, '');
    vm.runInContext(code, ctx, { filename: f + '.js' });
  }
  return { el, ctx, run: code => vm.runInContext(code, ctx) };
}

// values made inside the sandbox have other prototypes, which deepStrictEqual rejects
const plain = v => JSON.parse(JSON.stringify(v));

module.exports = { loadApp, plain };
