window.API = (() => {
  let token = null, lost = () => {}, closedF = () => {};
  async function post(body) {
    const r = await fetch(CFG.API_URL, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    return r.json();
  }
  async function call(action, data) {
    const body = Object.assign({ action, token }, data || {});
    let out, err;
    for (let i = 0; i < 3; i++) {
      try { out = await post(body); err = null; break; } catch (e) { err = e; await new Promise(r => setTimeout(r, 600 * (i + 1))); }
    }
    if (err) return { ok: false, error: 'network', msg: 'No connection to the lesson server. Check your internet and try again.' };
    if (out && out.error === 'session') { lost(); }
    if (out && out.error === 'dup' && action !== 'login') { lost(out.msg); }
    if (out && out.error === 'closed' && action !== 'login') { closedF(out.msg); }
    return out;
  }
  return { call, setToken: t => { token = t; }, getToken: () => token, onLost: f => { lost = f; }, onClosed: f => { closedF = f; } };
})();
