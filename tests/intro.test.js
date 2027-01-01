const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadApp, plain } = require('./helper.js');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function loadIntro({ reducedMotion = false, saveData = false } = {}) {
  const app = loadApp([]);
  app.ctx.matchMedia = q => ({ matches: reducedMotion && q.includes('reduced-motion') });
  app.ctx.navigator = { connection: { saveData } };
  app.run(read('js/scrolly3d.js').replace(/^\uFEFF/, ''));
  return app;
}
const trade = (date, points) => ({ date, dir: 'Long', entry_price: 100, exit_price: 100 + points, size: 1, multiplier: 1 });

test('intro numbers come from the trades of the active portfolio', () => {
  const { ctx, run } = loadIntro();
  // saved newest first, so the drawdown is only right when they are put in date order
  ctx.getActiveTrades = () => [trade('2026-01-04', 50), trade('2026-01-03', -120), trade('2026-01-02', -30), trade('2026-01-01', 200)];
  const m = plain(run('ScrollyIntro.metrics()'));
  assert.equal(m.sample, false);
  assert.equal(m.winRate, '50.0%');
  assert.equal(m.profitFactor, '1.67');
  assert.equal(m.maxDD, '-150');
  assert.deepEqual(m.equity, [0, 200, 170, 50, 100]);
});

test('intro shows labelled sample numbers when there are no trades', () => {
  const { ctx, run } = loadIntro();
  ctx.getActiveTrades = () => [];
  const m = plain(run('ScrollyIntro.metrics()'));
  assert.equal(m.sample, true);
  assert.match(m.winRate, /^\d+\.\d%$/);
  assert.equal(m.accounts.length, 3);
});

test('intro is skipped for reduced motion and data saver', async () => {
  for (const opts of [{ reducedMotion: true }, { saveData: true }]) {
    const { el, run } = loadIntro(opts);
    let removed = 0;
    el('scrolly-container').remove = () => { removed++; };
    await run('ScrollyIntro.prepare()');
    assert.equal(removed, 1);
  }
});

test('intro model is a compressed GLB below 2 MB', () => {
  const b = fs.readFileSync(path.join(ROOT, 'assets', 'intro.glb'));
  assert.equal(b.toString('latin1', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(8), b.length);
  assert.ok(b.length < 2 * 1024 * 1024);
  assert.ok(b.includes('EXT_meshopt_compression'));
});

test('every intro text in the page exists in Thai and English', () => {
  const { run } = loadIntro();
  const keys = [...read('index.html').matchAll(/data-i18n="(intro\.[^"]+)"/g)].map(m => m[1]);
  assert.ok(keys.length >= 18);
  for (const lang of ['th', 'en']) for (const k of keys) {
    const v = run(`(() => { lang = ${JSON.stringify(lang)}; return t(${JSON.stringify(k)}); })()`);
    assert.ok(v && v !== k, `${lang} ${k}`);
  }
});
