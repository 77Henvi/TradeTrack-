const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helper.js');

const { run, ctx } = loadApp(['ticker']);
const at = iso => Object.fromEntries(Array.from(run(`getMarketSessions(new Date('${iso}'))`), s => [s.name, s]));

test('summer: Thailand times', () => {
  const s = at('2026-07-15T13:30:45Z');   // 20:30 in Thailand
  assert.equal(s['LONDON'].range, '14:00 to 17:00');
  assert.equal(s['NY AM'].range, '20:30 to 23:00');
  assert.equal(s['NY LUNCH HOUR'].range, '23:00 to 01:00');
  assert.equal(s['NY PM'].range, '01:00 to 04:00');
  assert.equal(s['NY AM'].status, 'OPEN');
});

test('winter: London and New York move one hour later, Asia does not', () => {
  const s = at('2026-12-28T13:30:45Z');   // 20:30 in Thailand
  assert.equal(s['LONDON'].range, '15:00 to 18:00');
  assert.equal(s['NY AM'].range, '21:30 to 00:00');
  assert.equal(s['NY LUNCH HOUR'].range, '00:00 to 02:00');
  assert.equal(s['ASIA'].range, '08:00 to 12:00');
  assert.equal(s['NY AM'].status, 'CLOSED');
  assert.equal(at('2026-12-28T16:59:00Z')['NY AM'].status, 'OPEN');     // 23:59
  assert.equal(at('2026-12-28T17:00:00Z')['NY AM'].status, 'CLOSED');   // 00:00
});

test('logging in again does not start a second set of timers', async () => {
  ctx.fetch = async () => ({ json: async () => ({ economicCalendar: [] }) });
  const before = ctx.intervals.length;
  await run('startTickerRefresh()'); await run('startTickerRefresh()');
  assert.equal(ctx.intervals.length - before, 2);
});
