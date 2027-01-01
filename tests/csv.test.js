const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, plain } = require('./helper.js');

const { run, ctx } = loadApp(['modal']);
const parse = text => { ctx.csvText_ = text; return plain(run('parseCSV(csvText_)')); };
const HEAD = 'Date,Symbol,Type,Entry,Exit,Lots';

test('import without a multiplier column uses the preset contract size', () => {
  const r = parse(`${HEAD}\n2026-12-01,XAUUSD,buy,2650,2655,0.1\n2026-12-01,EURUSD,sell,1.08691,1.08543,1`);
  assert.deepEqual(r.trades.map(x => x.multiplier), [100, 100000]);
  assert.equal(r.warnings.length, 1);
});

test('import names symbols whose contract size is unknown', () => {
  const r = parse(`${HEAD}\n2026-12-01,BTCUSD,buy,100,110,1`);
  assert.equal(r.trades[0].multiplier, 1);
  assert.match(r.warnings.join(' '), /BTCUSD/);
});

test('a multiplier in the file always wins', () => {
  const r = parse(`${HEAD},Multiplier\n2026-12-01,XAUUSD,buy,2650,2655,0.1,10`);
  assert.equal(r.trades[0].multiplier, 10);
  assert.deepEqual(r.warnings, []);
});

test('export then import gives back the same trades', () => {
  const trades = [
    { date: '2026-12-01', sym: 'EURUSD', dir: 'Long', entry_price: 1.08543, exit_price: 1.08691, size: 0.5, multiplier: 100000, note: 'ทะลุแนวต้าน, "A+"', tag: 'Scalp', stop_loss: 1.08443, take_profit: 1.08743 },
    { date: '2026-12-02', sym: 'A,B', dir: 'Short', entry_price: 20, exit_price: 25, size: 2, multiplier: 1, note: '', tag: 'my, tag', stop_loss: null, take_profit: null },
  ];
  ctx.trades_ = trades;
  const r = parse(run('buildCSV(trades_)'));
  assert.equal(r.fatal, null); assert.deepEqual(r.errors, []);
  r.trades.forEach((got, i) => { const { actual_r, ...rest } = got; assert.deepEqual(rest, trades[i]); });
  assert.ok(Math.abs(r.trades[0].actual_r - 1.48) < 1e-6);
  assert.equal(r.trades[1].actual_r, null);
});

test('dates: ISO, MT4, day first, month first, Buddhist era, impossible', () => {
  const d = (s, dayFirst = true) => run(`parseCsvDate(${JSON.stringify(s)}, ${dayFirst})`);
  assert.equal(d('2024-03-15'), '2024-03-15');
  assert.equal(d('2024.03.15 10:30'), '2024-03-15');
  assert.equal(d('03/04/2024'), '2024-04-03');
  assert.equal(d('03/04/2024', false), '2024-03-04');
  assert.equal(d('15/03/2567'), '2024-03-15');
  assert.equal(d('31/02/2024'), null);
});

test('numbers: thousands, decimal comma, currency, junk', () => {
  const n = s => run(`parseCsvNum(${JSON.stringify(s)})`);
  assert.equal(n('1,234.50'), 1234.5);
  assert.equal(n('1.234,50'), 1234.5);
  assert.equal(n('$ 12'), 12);
  assert.equal(n('abc'), null);
});

test('rows with a bad size are skipped with their line number', () => {
  const r = parse(`${HEAD}\n2026-12-01,XAUUSD,buy,2650,2655,-1\n2026-12-01,XAUUSD,buy,2650,2655,1`);
  assert.equal(r.trades.length, 1);
  assert.equal(r.errors[0].line, 2);
});
