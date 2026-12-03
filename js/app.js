window.App = (() => {
  const { esc, tx } = Widgets;
  const $ = (s, r) => (r || document).querySelector(s);
  const LESSON = CONTENT.lesson, REVIEW = CONTENT.review;
  const PARTS = { R: ['Refresher', 'Heat and specific heat'], p1: ['Part 1', 'When the temperature stops rising'], p2: ['Part 2', 'Latent heat'], p3: ['Part 3', 'Heating curves and the staircase'], p4: ['Part 4', 'Solving, step by step'], p5: ['Part 5', 'Exercises on paper'] };
  const idxOf = id => LESSON.findIndex(n => n.id === id);
  const S = { student: null, st: null, strikes: 0, viol: 0, idleMs: 600000, maxStrikes: 3, seed: '', cur: null, timers: [], hb: null, authMsg: '', admin: false };
  const root = () => $('#app');
  // Saved progress keeps the server's original step numbering. This places it on the screens of this version of the lesson,
  // so nobody's saved progress has to be renumbered. ("p4.yt" is the removed Your turn step.)
  const SERVER_ORDER = LESSON.filter(n => !n.after).map(n => n.id);
  SERVER_ORDER.splice(SERVER_ORDER.indexOf('p4.ge4') + 1, 0, 'p4.yt');
  function place(st) {
    const seen = st.seen || {};
    let id = SERVER_ORDER[st.u];
    if (id === 'p4.ge4' && !seen['p4.ge3sol']) id = 'p4.ge3sol';
    if (id === 'p4.yt') id = 'p4.ge4sol';
    st.u = id ? idxOf(id) : LESSON.length;
    return st;
  }
  const clearTimers = () => { S.timers.forEach(clearInterval); S.timers = []; };
  const every = (f, ms) => { const t = setInterval(f, ms); S.timers.push(t); return t; };

  /* ---------- helpers ---------- */
  function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (bad ? ' bad' : ''); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), 2600); }
  function modal(html, acts, opt) {
    const o = $('#overlay'); o.classList.remove('hidden');
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}<div class="acts"></div></div>`;
    const box = $('.acts', o);
    (acts || []).forEach(a => { const b = document.createElement('button'); b.className = 'btn' + (a.ghost ? ' ghost' : ''); b.textContent = a.t; b.onclick = () => { if (!a.keep) closeModal(); a.f && a.f(); }; box.appendChild(b); });
    return o;
  }
  function closeModal() { const o = $('#overlay'); o.classList.add('hidden'); o.innerHTML = ''; }
  function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
  function setHeat(p) {
    const st = [[79, 124, 163], [201, 150, 62], [217, 72, 15]], t = Math.max(0, Math.min(1, p)) * 2, k = Math.min(1, Math.floor(t)), f = t - k, a = st[k], b = st[k + 1];
    document.documentElement.style.setProperty('--heat', `rgb(${lerp(a[0], b[0], f)},${lerp(a[1], b[1], f)},${lerp(a[2], b[2], f)})`);
  }
  const firstName = n => { n = String(n || ''); const i = n.indexOf(','); const f = i >= 0 ? n.slice(i + 1).trim() : n.trim(); return f.split(/\s+/)[0] || n; };
  const fmtScore = n => (n === '' || n == null) ? '–' : (Math.round(n * 10) / 10);

  /* ---------- boot & auth ---------- */
  async function boot() {
    API.onLost(m => forceSignOut(m || 'Your session ended. Please sign in again.'));
    API.onClosed(() => forceSignOut(''));
    const tok = localStorage.getItem('heat_token');
    if (tok) {
      API.setToken(tok); root().innerHTML = '<div class="spin"></div>';
      const r = await API.call('resume');
      if (r && r.ok) return begin(r);
      localStorage.removeItem('heat_token'); API.setToken(null);
      S.authMsg = r && r.error === 'network' ? r.msg : (r && r.error === 'closed' ? '' : (r && r.error === 'dup' ? r.msg : 'Please sign in again.'));
    }
    viewAuth();
  }
  function gsiReady() { if (S.wantBtn) mountGoogle(); }
  function viewAuth(extra) {
    Guard.disable(); clearTimers(); clearInterval(S.hb); document.body.classList.remove('locked'); document.body.classList.add('locked');
    root().innerHTML = `<div class="auth"><div class="auth-in">
      <div class="kicker"><span>Heat in Systems</span></div>
      <h1>Specific heat and <i>latent</i> heat</h1>
      ${S.authMsg ? `<div class="callout" role="alert">${esc(S.authMsg)}</div>` : ''}
      <ul class="rules"><li>Sign in with your own Google account. Your progress is saved and you stay signed in until you sign out.</li></ul>
      <div id="gbox"></div></div></div>`;
    S.authMsg = '';
    if (CFG.DEV) { $('#gbox').innerHTML = `<div class="field"><span>Test sign-in (development only)</span><input id="devem" value="student@example.com"></div><div class="field"><span>Name</span><input id="devnm" value="Test Student"></div><button class="btn big" id="devgo">Sign in</button>`; $('#devgo').onclick = () => onCredential({ credential: 'dev:' + $('#devem').value + '|' + $('#devnm').value }); return; }
    S.wantBtn = false; checkOpen();
  }
  async function checkOpen() {
    const r = await API.call('status');
    if (r && r.ok && r.open === false) { const b = $('#gbox'); if (b) b.innerHTML = `<div class="callout" role="alert"><b>This lesson link is now closed.</b><br>${esc(r.msg || '')}</div>`; return; }
    S.wantBtn = true; if (window.__gsi) mountGoogle();
  }
  function mountGoogle() {
    const box = $('#gbox'); if (!box || !window.google) return;
    google.accounts.id.initialize({ client_id: CFG.CLIENT_ID, callback: onCredential, auto_select: false, cancel_on_tap_outside: true });
    box.innerHTML = '<div class="gbtn" id="gbtn"></div>';
    google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large', shape: 'rectangular', text: 'signin_with', width: Math.min(320, box.clientWidth || 320) });
  }
  async function onCredential(resp) {
    S.idToken = resp.credential; root().innerHTML = '<div class="spin"></div>';
    const r = await API.call('login', { idToken: S.idToken });
    if (!r.ok) { S.authMsg = r.msg || r.error || 'Sign-in failed.'; return viewAuth(); }
    if (r.needSection) return viewSection(r);
    begin(r);
  }
  function viewSection(r) {
    root().innerHTML = `<div class="auth"><div class="auth-in">
      <div class="kicker"><b>First time here</b><span>${esc(r.student.email)}</span></div>
      <h1>Which class are you in?</h1>
      <p class="lead">You choose this once. Your teacher sees your scores and uploads under this section.</p>
      <div class="sect">${r.sections.map((s, i) => `<label><input type="radio" name="sec" value="${esc(s)}"${i === 0 ? ' checked' : ''}>${esc(s)}</label>`).join('')}</div>
      <label class="field"><span>Last name</span><input id="ln" maxlength="40" autocomplete="off" placeholder="Last name"></label>
      <label class="field"><span>First name</span><input id="fn" maxlength="40" autocomplete="off" placeholder="First name (and middle initial if you use one)"></label>
      <button class="btn big" id="go">Start the lesson</button></div></div>`;
    $('#go').onclick = async () => {
      const section = ($('input[name=sec]:checked') || {}).value; const last = $('#ln').value.trim().replace(/\s+/g, ' '), first = $('#fn').value.trim().replace(/\s+/g, ' ');
      if (!last || !first) { toast('Please type your last name and your first name.', true); return; }
      const name = last + ', ' + first;
      root().innerHTML = '<div class="spin"></div>';
      const x = await API.call('login', { idToken: S.idToken, section, name });
      if (!x.ok) { S.authMsg = x.msg || x.error; return viewAuth(); }
      begin(x);
    };
  }
  function begin(r) {
    API.setToken(r.token); localStorage.setItem('heat_token', r.token);
    S.student = r.student; S.st = place(r.state); S.strikes = r.strikes || 0; S.viol = r.violTotal || 0; S.idleMs = r.idleMs || 600000; S.maxStrikes = r.maxStrikes || 3; S.seed = r.student.email;
    S.admin = !!r.admin;   // set by the server only, for the teacher's verified Google account
    if (S.admin) { Guard.disable(); clearInterval(S.hb); shell(); return viewHome(); }
    Guard.enable({ idleMs: S.idleMs, warnMs: 60000, onStrike: onStrike, onIdleWarn: idleWarn, onIdle: () => signOut('idle'), onSuspect: (t, d) => API.call('violation', { type: t, detail: d, count: false }) });
    Guard.watermark(S.student.email);
    clearInterval(S.hb); S.hb = setInterval(heartbeat, 30000);
    shell();
    if (S.st.active) return viewCheck(LESSON.find(n => n.id === S.st.active.checkId), true);
    if (finishedAll()) return viewStudyList();
    if (!S.st.choice) return viewChoice();
    goCurrent();
  }
  async function heartbeat() {
    if (document.hidden || Guard.idleSeconds() > 60) return;
    const part = S.cur && S.cur.part ? S.cur.part : 'R';
    const r = await API.call('ping', { activeSec: 30, part });
    if (r && r.ok) { S.strikes = r.strikes; renderStrike(); }
  }
  async function signOut(why) {
    const msg = why === 'idle' ? 'You were signed out after 10 minutes without activity. Your progress is saved.' : '';
    try { await API.call('signout'); } catch (e) {}
    forceSignOut(msg);
  }
  function forceSignOut(msg) {
    localStorage.removeItem('heat_token'); API.setToken(null); closeModal(); $('#cover').classList.add('hidden');
    document.querySelectorAll('.stage').forEach(x => x.remove());
    try { window.google && google.accounts.id.disableAutoSelect(); } catch (e) {}
    S.authMsg = msg || ''; S.student = null; viewAuth();
  }
  const REASONS = { copy: 'Copying is not allowed in this lesson.', cut: 'Cutting text is not allowed in this lesson.', paste: 'Pasting is not allowed. Type your answer yourself.', screenshot_key: 'Screenshots are not allowed.', screenshot_shortcut: 'Screenshot shortcuts are not allowed.', screenshot_suspected: 'A screenshot attempt was detected.', devtools_key: 'Developer tools are not allowed.', print: 'Printing is not allowed.', view_source: 'Viewing the page source is not allowed.', screenshot_gesture: 'Screenshot gestures are not allowed.', split_screen: 'Split screen and floating windows are not allowed.' };
  const DETECTED = { copy: 'Copy', cut: 'Cut', paste: 'Paste', screenshot_key: 'Screenshot key', screenshot_shortcut: 'Screenshot shortcut', screenshot_suspected: 'Possible screenshot shortcut', screenshot_gesture: 'Screenshot gesture', split_screen: 'Split screen or floating window', devtools_key: 'Developer tools shortcut', print: 'Print', view_source: 'View page source' };
  const detected = type => DETECTED[type] || 'Blocked action';
  async function onStrike(type, detail) {
    const r = await API.call('violation', { type, detail });
    if (!r || !r.ok) return;
    S.strikes = r.strikes; S.viol = r.violTotal; renderStrike();
    if (r.signedOut) { forceSignOut('Strike ' + r.violTotal + '. Detected: ' + detected(type) + '. Starting ' + S.maxStrikes + ' strikes, you are signed out every after a new violation. Your progress is saved. Sign in again to continue.'); return; }
    modal(`<h3>Strike ${r.violTotal}</h3><p><b>Detected:</b> ${esc(detected(type))}</p><p>${esc(REASONS[type] || 'That action is not allowed in this lesson.')}</p><p class="note">This was recorded for your teacher. Starting ${S.maxStrikes} strikes, you are signed out every after a new violation.</p>`, [{ t: 'I understand' }]);
  }
  function idleWarn(sec) {
    let o = $('#overlay');
    if (o.dataset.idle !== '1') { modal(`<h3>Still there?</h3><p>You will be signed out in <b id="idsec">${sec}</b> seconds because there has been no activity. Your progress is saved.</p>`, [{ t: 'I am still here', f: () => { o.dataset.idle = '0'; Guard.stillHere(); } }, { t: 'Sign out', ghost: true, f: () => signOut('manual') }]); o.dataset.idle = '1'; }
    const e = $('#idsec'); if (e) e.textContent = sec;
  }

  /* ---------- shell, progress curve ---------- */
  function shell() {
    root().innerHTML = `<header class="top"><div class="top-in">
        <div class="brand">Heat <i>in</i> Systems</div><div class="spacer"></div>
        <div class="strike" title="Total violations on record"></div>
        <div class="who" id="who"></div>
        <button class="btn ghost sm" id="mapbtn">Map</button><button class="btn ghost sm" id="outbtn">Sign out</button></div>
        <div class="curvebar" id="curvebar"></div></header><main id="main"></main><div id="dockhost"></div>`;
    $('#who').innerHTML = `${esc(S.student.name)}<br><span class="mono" style="font-size:10px">${esc(S.student.section)}</span>`;
    $('#mapbtn').onclick = () => (finishedAll() ? viewStudyList() : viewHome());
    $('#outbtn').onclick = () => modal('<h3>Sign out?</h3><p>Your progress is saved. You will need to sign in with Google again.</p>', [{ t: 'Sign out', f: () => signOut('manual') }, { t: 'Stay', ghost: true }]);
    renderStrike(); renderCurve();
  }
  function renderStrike() {
    document.querySelectorAll('.strike').forEach(el => {
      el.className = 'strike ' + (S.viol > 0 ? 'warn' : 'hidden');
      el.innerHTML = `<span>VIOLATIONS</span><b>${Number(S.viol) || 0}</b>`;
    });
  }
  function renderCurve() {
    const bar = $('#curvebar'); if (!bar) return;
    const n = LESSON.length, u = Math.min(S.st.u, n), p = u / n;
    setHeat(p);
    const d = 'M12,50 L200,28 L330,28 L600,10 L800,10 L930,4';
    bar.innerHTML = `<svg viewBox="0 0 1000 56" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Lesson progress drawn as the heating curve of water"><path id="cv0" d="${d}" fill="none" stroke="var(--rule)" stroke-width="2" stroke-dasharray="1.5 3" vector-effect="non-scaling-stroke"/><path id="cv1" d="${d}" fill="none" stroke="var(--heat)" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle id="cvd" r="6" fill="var(--heat)" stroke="var(--paper)" stroke-width="1"/></svg>`;
    const p1 = $('#cv1'), L = p1.getTotalLength(); p1.style.strokeDasharray = L + ' ' + L; p1.style.strokeDashoffset = L * (1 - p); p1.style.transition = 'stroke-dashoffset .8s ease';
    const pt = p1.getPointAtLength(L * p); const dot = $('#cvd'); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
    const svg = $('svg', bar);
    LESSON.forEach((nd, i) => { if (nd.kind === 'check' || nd.kind === 'upload') { const q = (i + 1) / n, pp = $('#cv0').getPointAtLength(L * q); const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', pp.x); c.setAttribute('cy', pp.y); c.setAttribute('r', 4.5); c.setAttribute('fill', i < u ? 'var(--heat)' : 'var(--paper)'); c.setAttribute('stroke', 'var(--ink)'); c.setAttribute('stroke-width', '1'); svg.appendChild(c); } });
  }
  function setDock(html) { $('#dockhost').innerHTML = html ? `<div class="dock"><div class="dock-in">${html}</div></div>` : ''; }
  function toTop() { const f = () => { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } document.documentElement.scrollTop = 0; document.body.scrollTop = 0; }; f(); requestAnimationFrame(f); setTimeout(f, 120); }
  function main(html) { DnD.sweep(); clearTimers(); document.querySelectorAll('.stage').forEach(x => x.remove()); S.timers = []; setDock(''); const m = $('#main'); m.innerHTML = html; toTop(); return m; }

  /* ---------- navigation ---------- */
  function goCurrent() {
    if (S.st.u >= LESSON.length) return viewDone();
    go(LESSON[S.st.u].id);
  }
  function go(id, pre) {
    const i = idxOf(id); if (i < 0) return viewHome();
    if (i > S.st.u && !S.admin) { toast('That part is still locked.', true); return; }
    const n = LESSON[i]; S.cur = n;
    if (n.kind === 'screen') return viewScreen(n, i, pre);
    if (n.kind === 'builder') return viewBuilder(n, i);
    if (n.kind === 'check') return viewCheck(n);
    if (n.kind === 'upload') return viewUpload(n);
  }
  async function refreshState() { const r = await API.call('resume'); if (r && r.ok) { S.st = place(r.state); S.strikes = r.strikes; S.viol = r.violTotal; renderCurve(); renderStrike(); } }
  function nodeTitle(n) { return n.kind === 'check' ? CC[n.id].title + ': ' + CC[n.id].sub : n.title; }

  /* ---------- choice & home ---------- */
  function viewChoice() {
    S.cur = null;
    main(`<div class="wrap wide"><div class="kicker"><b>Welcome, ${esc(firstName(S.student.name))}</b><span>${esc(S.student.section)}</span></div>
      <h1 style="margin:12px 0 10px">Where do you want to begin?</h1>
      <p class="lead" style="font-family:var(--serif);font-size:21px;color:var(--ink2);max-width:36em">This lesson builds on heat, temperature and specific heat capacity (Q = mcΔT). If those ideas need a refresh, start with a short refresher. If you are comfortable with them, go straight on to phase changes and latent heat.</p>
      <div class="choice"><button class="opt" id="c1"><span class="mono">Option 1</span><h3>Refresh the basics first</h3><span>A short refresher on heat, temperature and specific heat capacity, with a few practice questions. Nothing here is graded.</span></button>
      <button class="opt" id="c2"><span class="mono">Option 2</span><h3>Go straight to the lesson</h3><span>Phase changes, latent heat, heating curves and the staircase method. Concept checks are graded.</span></button></div></div>`);
    $('#c1').onclick = async () => { await API.call('choose', { choice: 'review' }); S.st.choice = 'review'; viewReview(0, true); };
    $('#c2').onclick = async () => { await API.call('choose', { choice: 'continue' }); S.st.choice = 'continue'; goCurrent(); };
  }
  function viewHome() {
    if (finishedAll()) return viewStudyList();
    S.cur = null; const u = S.st.u;
    const groups = {}; LESSON.forEach((n, i) => { (groups[n.part] = groups[n.part] || []).push([n, i]); });
    let html = `<div class="wrap wide"><div class="kicker"><b>Lesson map</b><span>${esc(S.student.section)}</span></div><h2 style="margin:10px 0 6px">Your lesson, stage by stage</h2>
      <p class="note">${S.admin ? 'Admin view: every part is open. Nothing you do here is saved to the records.' : 'Finished parts can be revisited any time. Locked parts open as you pass the one before.'}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><button class="btn" id="resume">${S.admin ? 'Start from the first screen' : u >= LESSON.length ? 'See summary' : 'Continue where I left off'}</button></div>`;
    html += `<div class="parthead">${PARTS.R[0]} · ${PARTS.R[1]} <span class="note">(optional, not graded)</span></div><div class="map">` + REVIEW.map((n, k) => `<button class="mrow" data-r="${k}"><span class="s">${k + 1}</span><span class="tt"><small>refresher</small>${tx(n.title)}</span><span class="sc"></span></button>`).join('') + '</div>';
    ['p1', 'p2', 'p3', 'p4', 'p5'].forEach(pk => {
      html += `<div class="parthead">${PARTS[pk][0]} · ${PARTS[pk][1]}</div><div class="map">`;
      (groups[pk] || []).forEach(([n, i]) => {
        const done = i < u || (n.kind === 'check' && S.st.checks[n.id] && S.st.checks[n.id].masteryPassed);
        const cur = !S.admin && i === u && !done, locked = !S.admin && i > u;
        const ck = n.kind === 'check' ? S.st.checks[n.id] : null;
        const sc = ck && ck.attempts.length ? fmtScore(ck.best) + ' / 10' : '';
        html += `<button class="mrow ${done ? 'done' : ''} ${cur ? 'cur' : ''}" data-id="${n.id}" ${locked ? 'disabled' : ''}><span class="s">${done ? '✓' : (i + 1)}</span><span class="tt"><small>${n.kind}</small>${esc(nodeTitle(n))}</span><span class="sc">${sc}</span></button>`;
      });
      html += '</div>';
    });
    html += '</div>';
    main(html);
    $('#resume').onclick = goCurrent;
    document.querySelectorAll('.mrow').forEach(b => { b.onclick = () => (b.dataset.r != null ? viewReview(Number(b.dataset.r), false) : go(b.dataset.id)); });
  }
  /* ---------- study mode: shown once the whole lesson is finished (read only) ---------- */
  function finishedAll() { return !!(S.st && S.st.u >= LESSON.length && !S.st.active); }
  function studyItems() { return REVIEW.concat(LESSON.filter(n => n.kind === 'screen')); }
  function viewStudyList() {
    S.cur = { part: 'S' };
    const items = studyItems(); const groups = {};
    items.forEach((n, i) => { (groups[n.part] = groups[n.part] || []).push([n, i]); });
    let html = `<div class="wrap wide"><div class="kicker"><b>Study mode</b><span>${esc(S.student.section)}</span></div>
      <h1 style="margin:12px 0 10px">Welcome back, ${esc(firstName(S.student.name))}.</h1>
      <p class="lead" style="font-family:var(--serif);font-size:21px;color:var(--ink2);max-width:36em">You have finished this lesson, so everything is open to read again. There are no timers, no concept checks and nothing to submit here.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><button class="btn" id="st0">Start from the beginning</button><button class="btn ghost" id="stsum">See my summary</button></div>`;
    ['R', 'p1', 'p2', 'p3', 'p4'].forEach(pk => {
      if (!groups[pk]) return;
      html += `<div class="parthead">${PARTS[pk][0]} · ${PARTS[pk][1]}</div><div class="map">`;
      groups[pk].forEach(([n, i]) => { html += `<button class="mrow done" data-i="${i}"><span class="s">${i + 1}</span><span class="tt"><small>read</small>${tx(n.title)}</span><span class="sc"></span></button>`; });
      html += '</div>';
    });
    html += '</div>';
    main(html);
    $('#st0').onclick = () => viewStudy(0); $('#stsum').onclick = viewDone;
    document.querySelectorAll('.mrow').forEach(b => { b.onclick = () => viewStudy(Number(b.dataset.i)); });
  }
  function viewStudy(i) {
    S.cur = { part: 'S' }; const items = studyItems(); const n = items[i];
    if (!n) return viewStudyList();
    const kick = `<div class="kicker"><b>${PARTS[n.part][0]}</b><span>${PARTS[n.part][1]}</span><span>${i + 1} of ${items.length}</span></div>`;
    let inner;
    if (n.walk) inner = `<div class="probbox">${tx(n.walk.problem)}<span class="ref">Reference: ${esc(n.walk.ref)}</span></div><div class="walk" id="walk">${walkAll(n.walk)}</div>`;
    else inner = `<div class="${n.fig ? 'grid2 fig' : ''}"><div class="body">${n.body}</div>${n.fig ? `<div>${figureHTML(n.fig)}</div>` : ''}</div>`;
    main(`<div class="wrap"><div class="stack">${kick}<h2>${tx(n.title)}</h2>${leadHTML(n)}${inner}</div></div>`);
    if (n.fig) bindFigure(n.fig);
    setDock(`<button class="btn ghost sm" id="sb" ${i ? '' : 'disabled'}>Back</button><div class="lbl">${i + 1} / ${items.length}</div><div class="meter"><i style="width:${((i + 1) / items.length) * 100}%"></i></div><button class="btn" id="sn">${i + 1 >= items.length ? 'Back to contents' : 'Next'}</button>`);
    $('#sb').onclick = () => viewStudy(i - 1);
    $('#sn').onclick = () => (i + 1 < items.length ? viewStudy(i + 1) : viewStudyList());
  }
  function viewDone() {
    if (S.admin) return viewHome();
    S.cur = null;
    const rows = ['cc1', 'cc2', 'cc3', 'cc4'].map(id => { const c = S.st.checks[id]; return `<tr><td>${CC[id].title}</td><td>${CC[id].sub}</td><td>${c && c.attempts.length ? fmtScore(c.best) + ' / 10' : '–'}</td></tr>`; }).join('');
    const total = ['cc1', 'cc2', 'cc3', 'cc4'].reduce((a, id) => a + ((S.st.checks[id] && S.st.checks[id].best) || 0), 0);
    main(`<div class="wrap"><div class="kicker"><b>Lesson complete</b></div><h1 style="margin:10px 0">Well done, ${esc(firstName(S.student.name))}.</h1>
      <p class="lead" style="font-family:var(--serif);font-size:21px;color:var(--ink2)">Your best attempt on each concept check is the one that counts. Your handwritten Exercises were sent to your teacher.</p>
      <table class="t"><tr><th>Check</th><th>Topic</th><th>Best score</th></tr>${rows}<tr><td colspan="2"><b>Total of best attempts</b></td><td><b>${fmtScore(total)} / 40</b></td></tr></table>
      <button class="btn ghost" id="m">Back to the map</button></div>`);
    $('#m').onclick = () => (finishedAll() ? viewStudyList() : viewHome());
  }

  /* ---------- lesson screens ---------- */
  const leadHTML = n => (n && n.voice ? `<p class="lede">${tx(n.voice)}</p>` : '');
  function eqRow(l, r) { return `<span class="eql">${l}</span><span class="eqe">=</span><span class="eqr">${r}</span>`; }
  function givenRow(t) { const i = t.indexOf(' = '); return i < 0 ? `<span class="eql"></span><span class="eqe"></span><span class="eqr">${t}</span>` : eqRow(t.slice(0, i), t.slice(i + 3)); }
  // A worked example is shown as units: all the givens together, the required, one solution row per equal sign (all rows share one aligned grid), then the answer.
  function walkUnits(w) {
    const u = [];
    u.push(h => h.insertAdjacentHTML('beforeend', `<div class="wk"><b class="wl">Given</b>${w.fig ? `<div class="walkfig">${FIG.render(w.fig)}</div>` : ''}<div class="eqg">${w.given.map(givenRow).join('')}</div></div>`));
    u.push(h => h.insertAdjacentHTML('beforeend', `<div class="wk"><b class="wl">Required</b><div>${w.required}</div></div>`));
    w.rows.forEach(r => u.push(h => {
      let g = h.querySelector('.sol .eqg');
      if (!g) { h.insertAdjacentHTML('beforeend', '<div class="wk sol"><b class="wl">Solution</b><div class="eqg"></div></div>'); g = h.querySelector('.sol .eqg'); }
      g.insertAdjacentHTML('beforeend', (r[2] ? `<span class="stg">${r[2]}</span>` : '') + eqRow(r[0], r[1]));
    }));
    u.push(h => h.insertAdjacentHTML('beforeend', `<div class="wk ans"><b class="wl">Answer</b><div>${w.answer}</div></div>`));
    return u;
  }
  function walkStepHTML(w) { return `<div class="probbox">${tx(w.problem)}<span class="ref">Reference: ${esc(w.ref)}</span></div><div class="walk" id="walk"></div><button class="btn sm" id="shw">Show the first line</button>`; }
  function bindWalk(w, onAll) {
    const U = walkUnits(w); let k = 0;
    $('#shw').onclick = () => { U[k++]($('#walk')); $('#shw').textContent = k < U.length ? 'Show the next line' : 'All lines shown'; if (k >= U.length) { $('#shw').disabled = true; if (onAll) onAll(); } };
  }
  function walkAll(w) { const h = document.createElement('div'); walkUnits(w).forEach(f => f(h)); return h.innerHTML; }
  function figureHTML(key) { return `<div class="fig" id="figbox">${FIG.render(key)}<div class="cap">${esc(FIG.caps[key] || '')}</div></div>${key === 'roadmap' ? '<div class="stageinfo" id="stageinfo"><span class="note">Click a lettered piece of the curve.</span></div>' : ''}`; }
  function bindFigure(key) {
    if (key !== 'roadmap') return;
    document.querySelectorAll('#figbox .pc, #figbox .lt').forEach(el => el.addEventListener('click', () => {
      const st = el.dataset.stage, info = FIG.stageInfo[st]; $('#stageinfo').innerHTML = `<b>${info[0]}</b><br>${info[1]}`;
    }));
  }
  function kickerHTML(n, i) {
    const siblings = LESSON.filter(x => x.part === n.part && x.kind === 'screen'); const k = siblings.indexOf(n) + 1;
    return `<div class="kicker"><b>${PARTS[n.part][0]}</b><span>${PARTS[n.part][1]}</span><span>${k} of ${siblings.length}</span></div>`;
  }
  async function viewScreen(n, i, pre) {
    const first = pre && pre.ok ? pre : await API.call('enter', { nodeId: n.id });
    if (!first.ok) { toast(first.msg || 'Locked.', true); return viewHome(); }
    const done = !!first.done; let askOk = !!first.askOk || done;
    const dwell = done || n.walk ? 0 : (window.DWELL[n.id] || 12);
    let walked = done || S.admin;   // a worked solution must be shown to the last line first
    main(`<div class="wrap"><div class="stack">${kickerHTML(n, i)}<h2>${tx(n.title)}</h2>
      ${leadHTML(n)}
      ${n.walk ? walkStepHTML(n.walk) : `<div class="${n.fig ? 'grid2 fig' : ''}"><div class="body">${n.body}</div>${n.fig ? `<div>${figureHTML(n.fig)}</div>` : ''}</div>`}
      <div id="askhost"></div></div></div>`);
    bindFigure(n.fig);
    if (n.ask) mountAsk(n, 'askhost', ok => { askOk = ok; update(); }, done && !S.admin);
    let waited = 0, extra = 0;
    const prev = i > 0 && (S.admin || LESSON[i - 1].kind === 'screen') ? LESSON[i - 1] : null;
    setDock(`<button class="btn ghost sm" id="back" ${prev ? '' : 'disabled'}>Back</button><div class="lbl" id="lbl"></div><div class="meter"><i id="mt"></i></div><button class="btn" id="next" disabled>Continue</button>`);
    $('#back').onclick = () => prev && go(prev.id);
    function update() {
      const left = Math.max(0, Math.ceil(dwell + extra - waited)); const nx = $('#next'); if (!nx) return;
      $('#mt').style.width = (dwell ? Math.min(100, (waited / (dwell + extra)) * 100) : 100) + '%';
      if (left > 0) { nx.disabled = true; nx.textContent = 'Keep reading'; $('#lbl').textContent = 'Reading ' + left + ' s'; }
      else if (n.ask && !askOk) { nx.disabled = true; nx.textContent = 'Answer the question'; $('#lbl').textContent = 'Question'; }
      else if (n.walk && !walked) { nx.disabled = true; nx.textContent = 'Show all lines'; $('#lbl').textContent = 'Solution'; }
      else { nx.disabled = false; nx.textContent = i + 1 >= LESSON.length ? 'Finish' : 'Continue'; $('#lbl').textContent = 'Ready'; }
    }
    if (n.walk) bindWalk(n.walk, () => { walked = true; update(); });
    every(() => { if (!document.hidden && Guard.idleSeconds() < 40) { waited += 0.25; update(); } }, 250); update();
    $('#next').onclick = async () => {
      const nx = $('#next'); if (nx.disabled || (n.ask && !askOk)) return; nx.disabled = true; nx.textContent = 'One moment';
      const r = done ? { ok: true } : await API.call('advance', { nodeId: n.id, wantNext: true });
      if (r.ok) {
        if (r.state) { S.st = place(r.state); renderCurve(); }
        return i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id, r.next);
      }
      if (r.error === 'dwell') { extra += Math.ceil((r.waitMs || 3000) / 1000) + 1; toast('Take a moment longer with this one.'); update(); }
      else { toast(r.msg || 'Could not continue.', true); update(); }
    };
  }
  function mountAsk(n, hostId, onResult, answered) {
    const item = Widgets.BYID[n.ask]; const host = document.getElementById(hostId);
    if (answered && n.part !== 'R') {
      host.innerHTML = `<section class="asking"><header><span>Question</span><span>already answered</span></header><div class="in"><p style="margin:0 0 12px">You answered this question correctly earlier, so it is not required again.</p><button class="btn ghost sm" id="${hostId}r">Try the question again (optional)</button></div></section>`;
      document.getElementById(hostId + 'r').onclick = () => mountAsk(n, hostId, onResult, false);
      return;
    }
    host.innerHTML = `<section class="asking"><header><span>Question</span><span>${n.part === 'R' ? 'not graded' : S.admin ? 'optional in admin view' : 'answer correctly to continue'}</span></header><div class="in"><div id="${hostId}w"></div><div class="fbh"></div><div style="margin-top:14px"><button class="btn sm" id="${hostId}b" disabled>Check my answer</button></div></div></section>`;
    const w = Widgets.render(item, document.getElementById(hostId + 'w'), { seed: S.seed, onChange: () => { document.getElementById(hostId + 'b').disabled = !w.has(); } });
    const btn = document.getElementById(hostId + 'b'), fb = host.querySelector('.fbh');
    btn.onclick = async () => {
      btn.disabled = true; const r = await API.call('ask', { nodeId: n.id, answer: w.get() });
      if (!r.ok) { fb.innerHTML = `<div class="fb no">${esc(r.msg || 'Could not check that. Try again.')}</div>`; btn.disabled = false; return; }
      if (r.correct) { w.lock(); fb.innerHTML = `<div class="fb ok"><b>Correct.</b> ${tx(r.why || '')}</div>`; btn.style.display = 'none'; onResult(true); }
      else { fb.innerHTML = '<div class="fb no"><b>Not quite.</b> Read the text above once more, then change your answer.</div>'; btn.disabled = false; }
    };
  }

  /* ---------- refresher (ungated) ---------- */
  function viewReview(i, fromChoice) {
    S.cur = { part: 'R' }; const n = REVIEW[i];
    const kick = `<div class="kicker"><b>Refresher</b><span>Heat and specific heat</span><span>${i + 1} of ${REVIEW.length}</span></div>`;
    let inner;
    if (n.walk) inner = walkStepHTML(n.walk);
    else inner = `<div class="body">${n.body}</div><div id="askhost"></div>`;
    main(`<div class="wrap"><div class="stack">${kick}<h2>${tx(n.title)}</h2>${leadHTML(n)}${inner}</div></div>`);
    if (n.walk) bindWalk(n.walk);
    else if (n.ask) mountAsk(n, 'askhost', () => {});
    setDock(`<button class="btn ghost sm" id="rb" ${i ? '' : 'disabled'}>Back</button><div class="lbl">Refresher ${i + 1} / ${REVIEW.length}</div><div class="meter"><i style="width:${((i + 1) / REVIEW.length) * 100}%"></i></div><button class="btn" id="rn">${i + 1 >= REVIEW.length ? 'Finish refresher' : 'Next'}</button>`);
    $('#rb').onclick = () => viewReview(i - 1); $('#rn').onclick = () => {
      if (i + 1 < REVIEW.length) return viewReview(i + 1);
      modal('<h3>Refresher finished</h3><p>Ready for the lesson on phase changes and latent heat?</p>', [{ t: 'Go to the lesson', f: goCurrent }, { t: 'Open the map', ghost: true, f: viewHome }]);
    };
  }
  function openRef(id) {
    const n = LESSON.find(x => x.id === id) || REVIEW.find(x => x.id === id); if (!n || !n.body) return;
    modal(`<div class="kicker"><b>Re-read</b></div><h3 style="margin:6px 0 10px">${tx(n.title)}</h3>${leadHTML(n)}<div class="body">${n.body}</div>${n.fig ? `<div class="fig" style="margin-top:12px">${FIG.render(n.fig)}</div>` : ''}`, [{ t: 'Close' }]);
  }

  /* ---------- builders ---------- */
  async function viewBuilder(n, i) {
    const first = await API.call('enter', { nodeId: n.id });
    if (!first.ok) { toast(first.msg || 'Locked.', true); return viewHome(); }
    main(`<div class="wrap"><div class="stack"><div class="kicker"><b>${PARTS[n.part][0]}</b><span>${PARTS[n.part][1]}</span></div><div id="bhost"></div><div id="bnext"></div></div></div>`);
    const isDone = first.done;
    await Builder.mount($('#bhost'), n, { seed: S.seed, toast, onDone: async () => {
      await refreshState();
      $('#bnext').innerHTML = `<div class="callout">${S.admin ? '<b>Admin view.</b> Every step is shown solved.' : '<b>Problem complete.</b> You built every step yourself.'}</div><button class="btn" id="bn" style="margin-top:12px">Continue</button>`;
      $('#bn').onclick = () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id));
      if (!S.admin) $('#bn').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } });
  }

  /* ---------- concept checks (timed, one at a time) ---------- */
  async function viewCheck(n, resume) {
    S.cur = n;
    if (S.admin) return viewAdminCheck(n);
    if (resume) { const r = await API.call('checkState'); if (r.ok && r.active) return runner(n, r.cur, r.mode); if (r.finished) { await refreshState(); return finished(n, r); } }
    const r = await API.call('checkInfo', { checkId: n.id });
    if (!r.ok) return viewHome();
    const c = CC[n.id], st = r.state || { attempts: [], concluded: false, masteryPassed: false, tries: 0 };
    const secs = (id => Widgets.BYID[id].limit)(c.base[0]);
    let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${c.title}</b><span>${esc(c.sub)}</span></div><h2>${esc(c.sub)}</h2>`;
    html += rulesCard(false);
    if (st.attempts.length) html += `<div class="card"><div class="mono">Your attempts</div>${st.attempts.map((a, k) => `<div style="margin-top:6px">Attempt ${k + 1}: <b>${fmtScore(a.score)} / 10</b></div>`).join('')}<div style="margin-top:6px" class="note">The higher attempt counts as your grade.</div></div>`;
    if (st.bypassed) html += `<div class="callout"><b>This Concept Check was bypassed by your teacher.</b> Your score for it is recorded as 0, and the next part is open.</div>`;
    else if (st.masteryPassed && st.concluded) html += `<div class="callout"><b>Mastery Pass complete.</b> The next part is open.</div>`;
    else if (st.concluded) html += `<div class="callout"><b>Your graded attempts are finished.</b></div>`;
    html += `<div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div>`;
    if (r.reveal) html += revealHTML(n, r.reveal);
    html += '</div></div>';
    main(html);
    const acts = $('#acts'); const add = (t, f, ghost) => { const b = document.createElement('button'); b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = t; b.onclick = f; acts.appendChild(b); return b; };
    const i = idxOf(n.id);
    if (st.masteryPassed && st.concluded) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
    else if (!st.concluded) { delayBtn(add(st.attempts.length ? 'Start second attempt' : 'Start attempt 1', () => startCheck(n, 'graded')), st.attempts.length ? 6 : 10, st.attempts.length ? 'Start second attempt' : 'Start attempt 1'); if (st.attempts.length) add('Skip the second attempt and see the answers', async () => { const x = await API.call('checkDecline', { checkId: n.id }); if (x.ok) { S.st = place(x.state); viewCheck(n); } }, true); }
    else add('Go to the Mastery Pass', () => viewMastery(n));
    add('Back to the map', viewHome, true);
  }
  // Admin view of a Concept Check: what students read, then all five questions with the answers. No timer, nothing recorded.
  async function viewAdminCheck(n) {
    const r = await API.call('adminCheck', { checkId: n.id });
    if (!r.ok) { toast(r.msg || 'Could not load this check.', true); return viewHome(); }
    const c = CC[n.id], i = idxOf(n.id);
    main(`<div class="wrap"><div class="stack"><div class="kicker"><b>${c.title}</b><span>Admin view</span></div><h2>${esc(c.sub)}</h2>
      <div class="mono">What students see before the Concept Check</div>${rulesCard(false)}
      <div class="mono">What students see before the Mastery Pass (same five questions)</div>${rulesCard(true)}${DIFF_NOTE}${MASTERY_NOTE}
      ${c.base.map((id, k) => { const it = Widgets.BYID[id], a = r.reveal[id]; return `<div class="card"><div class="mono">Question ${k + 1} of ${c.base.length} · ${it.limit} s</div><div id="adq${k}"></div><div class="rev"><div class="mono">Answer</div><div class="ans">${Widgets.describeKey(it, a.key)}</div><div class="note">${tx(a.why)}</div></div></div>`; }).join('')}
      <div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div></div></div>`);
    c.base.forEach((id, k) => { Widgets.render(Widgets.BYID[id], $('#adq' + k), { seed: S.seed + k, stage: false }).lock(); });
    const acts = $('#acts'); const add = (t, f, ghost) => { const b = document.createElement('button'); b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = t; b.onclick = f; acts.appendChild(b); };
    add('Continue', () => (i + 1 >= LESSON.length ? viewHome() : go(LESSON[i + 1].id)));
    add('Back to the map', viewHome, true);
  }
  function rulesCard(mastery) {
    return `<div class="card ink"><p style="margin-top:0"><b>${mastery ? '5 questions.' : '5 questions, 10 points.'}</b> One question at a time, each with its own countdown.</p><ul class="note" style="padding-left:1.2em;margin:0"><li>The clock keeps running if you switch tabs or refresh.</li><li>A question you do not lock in before time runs out scores zero.</li><li>${mastery ? 'Only correctness counts.' : 'Only correctness counts. Answering faster earns no extra points.'}</li>${mastery ? '' : '<li>Each question is worth 2 points: a fully correct answer earns 2, anything else earns 0.</li><li>You get two graded attempts, and your higher score counts.</li>'}</ul></div>`;
  }
  /* ---------- Mastery Pass (its own screen, separate from the Concept Check) ---------- */
  async function viewMastery(n) {
    S.cur = n;
    const r = await API.call('checkInfo', { checkId: n.id });
    if (!r.ok) return viewHome();
    const c = CC[n.id], st = r.state || { attempts: [], concluded: false, masteryPassed: false, tries: 0 };
    if (!st.concluded) return viewCheck(n);
    const i = idxOf(n.id);
    let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${c.title}</b><span>Mastery Pass</span></div><h2>Mastery Pass</h2>`;
    html += rulesCard(true) + DIFF_NOTE;
    html += st.masteryPassed ? `<div class="callout"><b>Mastery Pass complete.</b> The next part is open.</div>` : MASTERY_NOTE;
    html += `<div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div></div></div>`;
    main(html);
    const acts = $('#acts'); const add = (t, f, ghost) => { const b = document.createElement('button'); b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = t; b.onclick = f; acts.appendChild(b); return b; };
    if (st.masteryPassed) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
    else delayBtn(add('Start the Mastery Pass', () => startCheck(n, 'mastery')), 8, 'Start the Mastery Pass');
    add('Back to the Concept Check', () => viewCheck(n), true);
    add('Back to the map', viewHome, true);
  }
  const DIFF_NOTE = `<div class="card"><p style="margin:0"><b>How this differs from the Concept Check:</b> the Concept Check is graded, so it earns your score, and you get two attempts with your best one counting. The Mastery Pass is not scored and only unlocks the next part, and you must answer all 5 questions correctly, with as many tries as you need.</p></div>`;
  const MASTERY_NOTE = `<div class="must"><b>Mastery Pass required</b>To open the next part you must answer <b>all 5 questions correctly</b> in the Mastery Pass. It uses the same five questions and the same time limits as your graded attempts. Its score is not recorded and never replaces your best score. If any answer is wrong, you can try again as many times as you need.</div>`;
  function delayBtn(b, secs, label) {
    b.disabled = true; let left = secs; const upd = () => { b.textContent = left > 0 ? label + ' (' + left + ' s)' : label; }; upd();
    const t = every(() => { left--; if (left <= 0) { clearInterval(t); b.disabled = false; } upd(); }, 1000);
  }
  function revealHTML(n, reveal) {
    const ids = CC[n.id].base;
    return `<div class="card"><div class="mono">Answers and explanations</div>${ids.map((id, k) => { const it = Widgets.BYID[id], r = reveal[id]; const stt = r.score == null ? '' : r.score >= .999 ? '<span class="st ok">Correct</span>' : '<span class="st no">Missed</span>';
      const q = it.type === 'ar' ? tx(it.assertion) + '<br><i>Reason:</i> ' + tx(it.reason) : tx((it.prompt || '').replace(/\{\d+\}/g, '____'));
      return `<div class="rev">${stt}<div style="margin:4px 0">${k + 1}. ${q}</div><div class="ans">${Widgets.describeKey(it, r.key)}</div><div class="note">${tx(r.why)}</div></div>`; }).join('')}</div>`;
  }
  async function startCheck(n, mode) {
    const r = await API.call('checkStart', { checkId: n.id, mode });
    if (!r.ok) { toast(r.msg || 'Could not start.', true); return viewCheck(n); }
    S.st.active = { checkId: n.id, mode };
    runner(n, r.cur, mode);
  }
  function runner(n, cur, mode) {
    clearTimers(); setDock(''); document.querySelectorAll('.stage').forEach(x => x.remove());
    const stage = document.createElement('div'); stage.className = 'stage';
    stage.innerHTML = `<div class="stage-top"><div class="row"><div class="mono" id="qlbl"></div><div class="timer" id="tm"><i></i></div><div class="secs" id="secs"></div><div class="strike" title="Total violations on record"></div></div></div>
      <div class="stage-in"><div class="qno" id="qno"></div><div id="qhost"></div></div>
      <div class="lockbar"><div class="in"><div class="hint" id="hint"></div><button class="btn big" id="lock" disabled>Lock in answer</button></div></div>`;
    document.body.appendChild(stage);
    renderStrike();
    let widget = null, deadline = 0, total = 1, locking = false, curQ = null;
    function showItem(c) {
      DnD.sweep(); curQ = c; locking = false; const item = Widgets.BYID[c.qid];
      $('#qlbl', stage).textContent = n ? CC[n.id].title + (mode === 'mastery' ? ' · Mastery Pass (not scored)' : ' · graded attempt') : '';
      $('#qno', stage).textContent = `Question ${c.idx + 1} of ${c.total}` + (mode === 'mastery' ? ' · not recorded' : ' · counts toward your score');
      $('#hint', stage).textContent = mode === 'mastery' ? 'All five must be correct to open the next part.' : 'Answers stay hidden until your attempts are done.';
      widget = Widgets.render(item, $('#qhost', stage), { seed: S.seed + c.idx, stage: true, onChange: () => { $('#lock', stage).disabled = locking || !widget.has(); } });
      $('#lock', stage).disabled = true; stage.scrollTop = 0;
      total = c.limitMs; deadline = performance.now() + c.remainingMs; tickTimer();
    }
    function tickTimer() {
      const left = Math.max(0, deadline - performance.now()), f = left / total;
      const bar = $('#tm i', stage); bar.style.transform = 'scaleX(' + f + ')'; const low = f < 0.25;
      $('#tm', stage).classList.toggle('low', low); $('#secs', stage).classList.toggle('low', low); $('#secs', stage).textContent = Math.ceil(left / 1000);
      if (left <= 0 && !locking) lock(true);
    }
    every(tickTimer, 100);
    async function lock(auto) {
      if (locking) return; locking = true; $('#lock', stage).disabled = true;
      const qid = curQ.qid, ans = widget ? widget.get() : null; if (widget) widget.lock();
      let r = await API.call('itemLock', { qid, answer: ans });
      if (!r.ok && r.error !== 'session') { await new Promise(x => setTimeout(x, 1200)); r = await API.call('itemLock', { qid, answer: ans }); }
      if (!r.ok) { if (r.error !== 'session') { toast(r.msg || 'Connection problem. Your clock is still running on the server.', true); } locking = false; return; }
      if (r.finished) { DnD.sweep(); stage.remove(); clearTimers(); await refreshState(); return finished(n, r); }
      if (r.cur) showItem(r.cur);
    }
    $('#lock', stage).onclick = () => lock(false);
    showItem(cur);
  }
  function finished(n, r) {
    n = n || LESSON.find(x => x.id === r.checkId); S.st.active = null;
    const c = CC[n.id]; const i = idxOf(n.id);
    let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${c.title}</b><span>${r.mode === 'mastery' ? 'Mastery Pass (not scored)' : 'graded attempt ' + r.attemptNo}</span></div>`;
    if (r.mode === 'graded') {
      html += `<div class="score">${fmtScore(r.score)}<small> / ${r.max}</small></div>`;
      if (r.perfect) html += `<p class="lead" style="font-family:var(--serif);font-size:22px">Perfect. That counts as your Mastery Pass, so the next part is open.</p>`;
      else if (!r.concluded) html += `<p class="lead" style="font-family:var(--serif);font-size:22px">The correct answers stay hidden for now. Do you want a second attempt? The higher of your two scores is the one that counts.</p>`;
      else html += `<p class="lead" style="font-family:var(--serif);font-size:22px">Your best score is <b>${fmtScore(r.best)} / 10</b>. Study the answers below.</p>`;
      html += `<div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div>`;
      if (r.reveal) html += revealHTML(n, r.reveal);
    } else {
      const flags = r.perItem || {};
      if (r.passed) html += `<div class="score" style="color:var(--ok)">Passed</div><p class="lead" style="font-family:var(--serif);font-size:22px">Every answer correct. The next part is open.</p><div id="acts"></div>`;
      else {
        html += `<div class="score">${Object.values(flags).filter(Boolean).length}<small> / 5 correct</small></div><p class="lead" style="font-family:var(--serif);font-size:22px">Not all correct yet. You need <b>all 5 correct</b> to open the next part. Re-read the parts below, then try again.</p>`;
        html += `<div class="card">${Object.keys(flags).map(q => { const it = Widgets.BYID[q]; return `<div class="rev"><span class="st ${flags[q] ? 'ok' : 'no'}">${flags[q] ? 'Correct' : 'Not yet'}</span><div style="margin:4px 0">${tx((it.type === 'ar' ? it.assertion : (it.prompt || '').replace(/\{\d+\}/g, '____')))}</div>${flags[q] ? '' : `<button class="link" data-ref="${esc(it.ref)}">Re-read the part this comes from</button>`}</div>`; }).join('')}</div><div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div>`;
      }
    }
    html += '</div></div>';
    main(html);
    document.querySelectorAll('[data-ref]').forEach(b => { b.onclick = () => openRef(b.dataset.ref); });
    const acts = $('#acts'); const add = (t, f, g) => { const b = document.createElement('button'); b.className = 'btn' + (g ? ' ghost' : ''); b.textContent = t; b.onclick = f; acts.appendChild(b); return b; };
    if (r.mode === 'graded') {
      if (!r.concluded) { delayBtn(add('Yes, second attempt', () => startCheck(n, 'graded')), 5, 'Yes, second attempt'); add('No, show me the answers', async () => { const x = await API.call('checkDecline', { checkId: n.id }); if (x.ok) { S.st = place(x.state); viewCheck(n); } }, true); }
      else if (r.perfect) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
      else add('Go to the Mastery Pass', () => viewMastery(n));
    } else if (r.passed) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
    else delayBtn(add('Try again', () => startCheck(n, 'mastery')), 5, 'Try again');
    add('Back to the map', viewHome, true);
  }

  /* ---------- exercises upload ---------- */
  async function viewUpload(n) {
    const first = await API.call('enter', { nodeId: n.id });
    if (!first.ok) { toast(first.msg || 'Locked.', true); return viewHome(); }
    const up = S.st.upload || {}; const ex = up.ex || {}; const loc = {}; const locked = !!up.submittedAt;
    const MAXB = 10 * 1024 * 1024; let fileInfo = up.file || null;
    const viewOnly = locked || S.admin;
        let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${PARTS.p5[0]}</b><span>${PARTS.p5[1]}</span></div><h2>Solve these on paper, then upload one PDF</h2>
      <p class="lede">Now it is your turn. Write the full solution of both exercises by hand: Given, Required, Solution and Answer, with units on every line. Scan or photograph every page, then combine them into <b>one single PDF file</b> with Exercise 1 first and Exercise 2 after it.</p>`;
    n.exercises.forEach((e, k) => {
      html += `<section class="ex" id="ex_${e.id}"><header><span>Exercise ${k + 1}</span></header><div class="in">
        <div class="probbox" style="font-size:19px">${tx(e.text)}</div>
        ${e.special ? `<div class="must"><b>Required in your Given</b>${tx(e.special)}</div>` : ''}</div></section>`;
    });
    html += `<section class="ex" id="ex_file"><header><span>Your PDF</span><span class="st" id="st_file"></span></header><div class="in">
      <ul class="note" style="padding-left:1.2em;margin:0 0 12px"><li>Upload <b>one PDF file only</b>: all your scanned or photographed handwritten pages for both exercises, in order.</li><li>The file must be a <b>PDF</b> and <b>not larger than 10 MB</b>. Other file types and larger files are rejected.</li><li>Uploading again before you submit replaces the earlier file.</li></ul>
      <div id="fileinfo" class="mono"></div>
      ${viewOnly ? '' : '<button class="btn" id="pick">Choose PDF file</button><input type="file" accept="application/pdf,.pdf" id="fi_pdf" class="hidden">'}</div></section>`;
    html += `<div class="card ink"><p style="margin:0 0 10px" id="subtxt"></p>${viewOnly ? '' : '<p class="note" style="margin:0 0 10px"><b>Warning:</b> once you submit, your PDF is locked and cannot be edited anymore.</p>'}${viewOnly ? '' : '<button class="btn big" id="sub" disabled>Submit my PDF</button>'}</div>${S.admin ? '<button class="btn ghost" id="admmap">Back to the map</button>' : ''}</div></div>`;
    main(html);
    const sizeTxt = b => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
    function showFile() {
      $('#fileinfo').textContent = fileInfo ? 'PDF received: ' + sizeTxt(fileInfo.size) : 'No file uploaded yet.';
      $('#st_file').textContent = fileInfo ? 'uploaded' : 'no file yet';
    }
    function refresh() {
      showFile();
      if (S.admin) { $('#subtxt').textContent = 'Admin view: uploading and submitting are turned off.'; return; }
      if (locked) { $('#subtxt').textContent = 'Submitted ' + up.submittedAt + '. Your submission can no longer be edited.'; return; }
      const ok = !!fileInfo;
      $('#sub').disabled = !ok;
      $('#subtxt').textContent = ok ? 'Everything is ready. Submit when you are happy with your PDF.' : 'Upload one PDF to be able to submit.';
    }
    refresh();
    if (S.admin) { $('#admmap').onclick = viewHome; return; }
    if (locked) { document.querySelectorAll('.ex input').forEach(x => { x.disabled = true; }); return; }
    $('#pick').onclick = () => $('#fi_pdf').click();
    $('#fi_pdf').onchange = async (ev) => {
      const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
      const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      if (!isPdf) { toast('Only a PDF file is accepted. Combine your pages into one PDF and try again.', true); return; }
      if (f.size > MAXB) { toast('That file is ' + sizeTxt(f.size) + '. The limit is 10 MB. Make the PDF smaller and try again.', true); return; }
      if (f.size < 100) { toast('That file looks empty. Choose your PDF again.', true); return; }
      toast('Uploading your PDF…');
      try {
        const b64 = await new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(String(rd.result).split(',')[1] || ''); rd.onerror = rej; rd.readAsDataURL(f); });
        const r = await API.call('upload', { exId: 'file', mime: 'application/pdf', data: b64 });
        if (!r.ok) { toast(r.msg || 'Upload failed. Try again.', true); return; }
        fileInfo = { size: f.size }; refresh(); toast('PDF uploaded.');
      } catch (x) { toast('That file could not be read. Try another.', true); }
    };
    $('#sub').onclick = () => {
      modal('<h3>Submit your PDF?</h3><p><b>Once you submit, you cannot edit or replace anything.</b> Your PDF will be final.</p><p class="note">Check that every page is clear and readable, and that Exercise 2 shows your hand-drawn heating curve in the Given.</p>', [
        { t: 'Yes, submit and lock', f: async () => {
          $('#sub').disabled = true;
          const r = await API.call('uploadFinish');
          if (!r.ok) { toast(r.msg || 'Could not submit.', true); refresh(); return; }
          S.st = place(r.state); await refreshState(); modal('<h3>Submitted</h3><p>Your PDF was sent to your teacher. It is now locked and cannot be edited. Well done finishing the lesson.</p>', [{ t: 'See my summary', f: viewDone }]);
        } },
        { t: 'Go back and check', ghost: true }]);
    };
  }
  return { boot, gsiReady, S };
})();
document.addEventListener('DOMContentLoaded', () => App.boot());
