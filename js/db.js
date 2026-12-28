// ─── SUPABASE DATA LAYER ──────────────────────────────────────────────────────
// Supabase returns at most 1,000 rows per request by default, without an error. Ask for the total too, and
// page through the rest when the first answer is short. Steps by the rows received, so a lower server limit works.
const TRADES_PAGE = 1000;
async function fetchAllTrades() {
  const first = await sb.from('trades').select('*', { count: 'exact' }).order('date', { ascending: true });
  if (first.error) return first;
  const total = first.count ?? first.data.length;
  if (first.data.length >= total) return first;

  // many trades share a date: without the id tie-break, pages could repeat or skip rows
  const byId = new Map();
  for (let from = 0; from < total;) {
    const { data, error } = await sb.from('trades').select('*')
      .order('date', { ascending: true }).order('id', { ascending: true })
      .range(from, from + TRADES_PAGE - 1);
    if (error) return { data: null, error };
    if (!data.length) break;
    data.forEach(tr => byId.set(tr.id, tr));
    from += data.length;
  }
  // within one day, go back to the order the trades were logged in (when the table has created_at)
  const data = [...byId.values()].sort((a, b) =>
    a.date.localeCompare(b.date) || String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')));
  return { data, error: null };
}

// Returns false when loading failed, so the caller can try again later
async function loadAllData() {
  const { data: ports, error: pErr } = await sb
    .from('portfolios').select('*').order('created_at', { ascending: true });
  if (pErr) { toast(t('db.errLoadPorts'), 'error'); return false; }

  const { data: trades, error: tErr } = await fetchAllTrades();
  if (tErr) { toast(t('db.errLoadTrades'), 'error'); return false; }

  portfolios = (ports || []).map(p => ({
    ...p,
    trades: (trades || []).filter(t => t.portfolio_id === p.id)
  }));

  if (portfolios.length === 0) {
    document.getElementById('welcomeOverlay').classList.add('open');
    setTimeout(() => document.getElementById('w-name')?.focus(), 200);
  } else {
    const savedId = localStorage.getItem('active_portfolio_' + currentUser.id);
    activePortfolioId = savedId && portfolios.find(p => p.id === savedId)
      ? savedId : portfolios[0].id;
  }
  return true;
}

// ─── PORTFOLIO CRUD ───────────────────────────────────────────────────────────
async function dbCreatePortfolio(name, balance) {
  const { data, error } = await sb.from('portfolios')
    .insert({ name, balance: parseFloat(balance), user_id: currentUser.id })
    .select().single();
  if (error) { toast(t('db.errCreatePort'), 'error'); return null; }
  return { ...data, trades: [] };
}
async function dbUpdatePortfolio(id, name, balance) {
  const { error } = await sb.from('portfolios').update({ name, balance: parseFloat(balance) }).eq('id', id);
  if (error) { toast(t('db.errUpdatePort'), 'error'); return false; }
  return true;
}
async function dbDeletePortfolio(id) {
  const { error } = await sb.from('portfolios').delete().eq('id', id);
  if (error) { toast(t('db.errDelPort'), 'error'); return false; }
  return true;
}

// ─── TRADE CRUD ───────────────────────────────────────────────────────────────
async function dbSaveTrade(portfolioId, d) {
  const { data, error } = await sb.from('trades').insert({
    portfolio_id: portfolioId, user_id: currentUser.id,
    date: d.date, sym: d.sym, dir: d.dir,
    entry_price: d.entry, exit_price: d.exit,
    size: d.size, multiplier: d.multiplier || 1,
    note: d.note || '', tag: d.tag || '', account: d.account || 0,
    stop_loss: d.stop_loss ?? null, take_profit: d.take_profit ?? null, actual_r: d.actual_r ?? null,
  }).select().single();
  if (error) { toast(t('db.errSaveTrade'), 'error'); return null; }
  return data;
}
async function dbUpdateTrade(id, d) {
  const { error } = await sb.from('trades').update({
    date: d.date, sym: d.sym, dir: d.dir,
    entry_price: d.entry, exit_price: d.exit,
    size: d.size, multiplier: d.multiplier || 1,
    note: d.note || '', tag: d.tag || '', account: d.account || 0,
    stop_loss: d.stop_loss ?? null, take_profit: d.take_profit ?? null, actual_r: d.actual_r ?? null,
  }).eq('id', id);
  if (error) { toast(t('db.errUpdateTrade'), 'error'); return false; }
  return true;
}
// Batch insert (CSV import). Returns the saved rows, or null on error.
// No toast here. The caller reports progress/partial failure itself.
async function dbInsertTrades(rows) {
  const { data, error } = await sb.from('trades').insert(rows).select();
  if (error) { console.error('Batch insert failed:', error); return null; }
  return data || [];
}
async function dbDeleteTrade(id) {
  const { error } = await sb.from('trades').delete().eq('id', id);
  if (error) { toast(t('db.errDelTrade'), 'error'); return false; }
  return true;
}

// ─── ACTIVE PORTFOLIO PERSISTENCE ─────────────────────────────────────────────
function saveActivePortfolio() {
  if (currentUser) localStorage.setItem('active_portfolio_' + currentUser.id, activePortfolioId);
}
