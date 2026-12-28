const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helper.js');

const SESSION = { user: { id: 'u1', email: 'demo@example.test' } };

async function start({ session = SESSION, hash = '', loads = [true] } = {}) {
  const calls = { updated: [], signOut: 0 };
  let emit;
  const sb = { auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange: cb => { emit = cb; },
    updateUser: async v => { calls.updated.push(v.password); emit('USER_UPDATED', session); return { error: null }; },
    signOut: async () => { calls.signOut++; emit('SIGNED_OUT', null); },
    resetPasswordForEmail: async (email, o) => { calls.reset = o; return { error: null }; },
  } };
  const app = loadApp(['auth'], { sb, hash });
  app.ctx.loads_ = loads;
  app.run(`var loadCount = 0, tickers = 0;
    async function loadAllData() { return loads_[loadCount++] ?? true; }
    function initAppListeners() {} function renderPortfolioTabs() {} function render() {} function startTickerRefresh() { tickers++; }`);
  await app.run('initAuth()');
  const settle = () => new Promise(r => setTimeout(r, 5));
  await settle();
  return { ...app, calls, emit: (e, s) => { emit(e, s); return settle(); }, settle };
}

test('repeat events for the same user do not load the data again', async () => {
  const a = await start();
  await a.emit('INITIAL_SESSION', SESSION); await a.emit('TOKEN_REFRESHED', SESSION); await a.emit('SIGNED_IN', SESSION);
  assert.equal(a.run('loadCount'), 1);
});

test('logging out clears the data, logging in loads it again', async () => {
  const a = await start();
  a.run(`portfolios = [{ id: 'p' }]`);
  await a.emit('SIGNED_OUT', null);
  assert.equal(a.run('portfolios.length'), 0);
  assert.equal(a.el('authScreen').style.display, 'flex');
  await a.emit('SIGNED_IN', SESSION);
  assert.equal(a.run('loadCount'), 2);
});

test('a failed load is tried again on the next event', async () => {
  const a = await start({ loads: [false, true] });
  await a.emit('TOKEN_REFRESHED', SESSION); await a.emit('TOKEN_REFRESHED', SESSION);
  assert.equal(a.run('loadCount'), 2);
});

test('reset link: asks for a new password, checks it, saves it, then opens the app', async () => {
  const a = await start({ hash: '#access_token=x&type=recovery' });
  await a.emit('PASSWORD_RECOVERY', SESSION);
  assert.equal(a.el('recoveryForm').style.display, 'block');
  assert.equal(a.run('loadCount'), 0);

  a.el('a-newpass').value = 'abc'; a.el('a-newpass2').value = 'abc'; await a.run('saveNewPassword()');
  a.el('a-newpass').value = 'abcdef'; a.el('a-newpass2').value = 'abcdeg'; await a.run('saveNewPassword()');
  assert.deepEqual(a.calls.updated, []);

  a.el('a-newpass2').value = 'abcdef'; await a.run('saveNewPassword()'); await a.settle();
  assert.deepEqual(a.calls.updated, ['abcdef']);
  assert.equal(a.el('recoveryForm').style.display, 'none');
  assert.equal(a.el('a-newpass').value, '');
  assert.equal(a.run('loadCount'), 1);
});

test('cancelling a reset signs out and returns to the login form', async () => {
  const a = await start({ hash: '#access_token=x&type=recovery' });
  await a.run('cancelRecovery()');
  assert.equal(a.calls.signOut, 1);
  assert.equal(a.el('authForm').style.display, 'block');
  assert.equal(a.run('loadCount'), 0);
});

test('an expired link explains itself', async () => {
  const a = await start({ session: null, hash: '#error=access_denied&error_code=otp_expired' });
  assert.equal(a.el('authMsg').textContent, a.run(`t('auth.errLink')`));
});

test('the reset email points back to this page', async () => {
  const a = await start({ session: null });
  a.el('a-email').value = 'demo@example.test';
  await a.run('forgotPassword()');
  assert.equal(a.calls.reset.redirectTo, 'https://example.test/TrackTrade/');
});

test('server unreachable with a saved login: explains itself instead of a black page', async () => {
  let answer;
  const down = { name: 'AuthRetryableFetchError', message: 'Failed to fetch' };
  const sb = { auth: {
    getSession: () => new Promise(r => { answer = r; }), onAuthStateChange() {},
    signInWithPassword: async () => ({ error: down }),
  } };
  const a = loadApp(['auth'], { sb });
  a.ctx.setTimeout = fn => setTimeout(fn, 5);   // don't wait the real 8 seconds
  const booting = a.run('initAuth()');
  assert.equal(a.el('loadingOverlay').style.display, 'flex');

  await new Promise(r => setTimeout(r, 30));
  const explained = () => {
    assert.equal(a.el('authScreen').style.display, 'flex');
    assert.equal(a.el('loadingOverlay').style.display, 'none');
    assert.equal(a.el('authMsg').style.display, 'block');
    assert.equal(a.el('authMsg').textContent, a.run(`t('auth.errServer')`));
  };
  explained();
  answer({ data: { session: null }, error: down }); await booting;
  explained();

  a.el('authMsg').textContent = '';
  a.el('a-email').value = 'demo@example.test'; a.el('a-pass').value = 'abcdef';
  await a.run('login()');   // must not blame the password
  explained();
});
