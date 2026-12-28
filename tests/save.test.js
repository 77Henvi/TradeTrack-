const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helper.js');

function setup(size) {
  const app = loadApp(['portfolio', 'modal']);
  app.run(`
    var saves = 0; function render() {} function saveActivePortfolio() {} function localDateStr() { return '2026-12-01'; }
    portfolios = [{ id: 'p', name: 'A', balance: 1000, trades: [] }]; activePortfolioId = 'p';
    dbSaveTrade = async (_, d) => { saves++; await new Promise(r => setTimeout(r, 5)); return { id: 't' + saves, ...d }; };
  `.replace('dbSaveTrade =', 'var dbSaveTrade ='));
  Object.entries({ 'f-sym-select': 'XAUUSD', 'f-date': '2026-12-01', 'f-entry': '2650', 'f-exit': '2655', 'f-size': size, 'f-mult': '100' })
    .forEach(([id, v]) => { app.el(id).value = v; });
  return app;
}

test('double click saves one trade, and saving works again afterwards', async () => {
  const { run } = setup('1');
  await Promise.all([run('saveTrade()'), run('saveTrade()')]);
  assert.equal(run('saves'), 1);
  await run('saveTrade()');
  assert.equal(run('saves'), 2);
});

test('zero and negative sizes are refused', async () => {
  for (const size of ['0', '-1']) {
    const { run } = setup(size);
    await run('saveTrade()');
    assert.equal(run('saves'), 0);
  }
});

test('double click creates one portfolio', async () => {
  const { run } = setup('1');
  run(`var made = 0; var dbCreatePortfolio = async name => { made++; return { id: 'n', name, trades: [] }; };`);
  await Promise.all([run(`createPortfolio('B', 1)`), run(`createPortfolio('B', 1)`)]);
  assert.equal(run('made'), 1);
});
