const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helper.js');

// Behaves like Supabase: never returns more than maxRows, and says nothing about the rest
function fakeDb(rows, maxRows, failFrom = Infinity) {
  const db = { requests: 0 };
  db.from = () => {
    const order = []; let from = 0, to = Infinity;
    const q = {
      select: () => q,
      order: k => { order.push(k); return q; },
      range: (a, b) => { from = a; to = b; return q; },
      then(resolve) {
        db.requests++;
        if (from >= failFrom) return resolve({ data: null, count: null, error: { message: 'boom' } });
        const sorted = [...rows].sort((a, b) => { for (const k of order) { if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1; } return 0; });
        resolve({ data: sorted.slice(from, Math.min(to + 1, from + maxRows)), count: rows.length, error: null });
      },
    };
    return q;
  };
  return db;
}
const makeRows = n => Array.from({ length: n }, (_, i) => ({
  id: 'id' + String((i * 7919) % n).padStart(6, '0'), date: `2026-01-${String(1 + Math.floor(i / 400)).padStart(2, '0')}`, created_at: String(i).padStart(6, '0'),
}));

for (const [n, maxRows] of [[0, 1000], [999, 1000], [1000, 1000], [2500, 1000], [2500, 300]]) {
  test(`loads all ${n} trades when the server returns ${maxRows} at most`, async () => {
    const rows = makeRows(n), sb = fakeDb(rows, maxRows);
    const { data, error } = await loadApp(['db'], { sb }).run('fetchAllTrades()');
    assert.equal(error, null);
    assert.deepEqual(Array.from(data, r => r.id), rows.map(r => r.id));   // complete, and in logged order
    if (n <= maxRows) assert.equal(sb.requests, 1);
  });
}

test('an error halfway is reported, not shown as a short list', async () => {
  const { data, error } = await loadApp(['db'], { sb: fakeDb(makeRows(2500), 1000, 1000) }).run('fetchAllTrades()');
  assert.equal(data, null);
  assert.equal(error.message, 'boom');
});
