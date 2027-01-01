const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helper.js');

const { run } = loadApp([]);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not close to ${b}`);

test('pnl: long, short and contract size', () => {
  near(run(`pnl({ dir: 'Long',  entry_price: 2650, exit_price: 2655, size: 0.1, multiplier: 100 })`), 50);
  near(run(`pnl({ dir: 'Short', entry_price: 2650, exit_price: 2655, size: 0.1, multiplier: 100 })`), -50);
  near(run(`pnl({ dir: 'Long',  entry_price: 1.08543, exit_price: 1.08691, size: 1, multiplier: 100000 })`), 148);
  near(run(`pnl({ dir: 'Long',  entry_price: 10, exit_price: 12, size: 3 })`), 6);
});

test('portfolioStats: balance and return come from every trade', () => {
  const s = run(`portfolioStats({ balance: 1000, trades: [
    { dir: 'Long', entry_price: 10, exit_price: 60, size: 1 }, { dir: 'Short', entry_price: 10, exit_price: 160, size: 1 }] })`);
  near(s.pnl, -100); near(s.bal, 900); near(s.ret, -10);
});

test('fmtPrice keeps forex decimals and never adds a plus', () => {
  assert.equal(run('fmtPrice(1.08543)'), '1.08543');
  assert.equal(run('fmtPrice(2650.5)'), '2,650.5');
  assert.equal(run('fmtPrice(0.00001234)'), '0.00001234');
  assert.equal(run('fmtPrice(null)'), '—');
});

test('fmtMoney puts the sign before the dollar', () => {
  assert.equal(run('fmtMoney(-250.5)'), '-$250.50');
  assert.equal(run('fmtMoney(1234.5)'), '$1,234.50');
  assert.equal(run('fmtMoney(94.8, 2, true)'), '+$94.80');
  assert.equal(run('fmtMoney(-0.001)'), '$0.00');
});
