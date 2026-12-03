window.App = (() => {
  const { esc, tx } = Widgets;
  const $ = (s, r) => (r || document).querySelector(s);
  const LESSON = CONTENT.lesson, REVIEW = CONTENT.review;
  const PARTS = { R: ['Review', 'Slides 5 to 19'], p1: ['Part 1', 'When the temperature stops rising'], p2: ['Part 2', 'Latent heat'], p3: ['Part 3', 'Heating curves and the staircase'], p4: ['Part 4', 'Solving, step by step'], p5: ['Part 5', 'Exercises on paper'] };
  const idxOf = id => LESSON.findIndex(n => n.id === id);
  const S = { student: null, st: null, strikes: 0, viol: 0, idleMs: 600000, maxStrikes: 3, seed: '', cur: null, timers: [], hb: null, authMsg: '' };
  const root = () => $('#app');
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
  const fmtScore = n => (n === '' || n == null) ? '–' : (Math.round(n * 10) / 10);

  /* ---------- boot & auth ---------- */
  async function boot() {
    API.onLost(() => forceSignOut('Your session ended. Please sign in again.'));
    const tok = localStorage.getItem('heat_token');
    if (tok) {
      API.setToken(tok); root().innerHTML = '<div class="spin"></div>';
      const r = await API.call('resume');
      if (r && r.ok) return begin(r);
      localStorage.removeItem('heat_token'); API.setToken(null);
      S.authMsg = r && r.error === 'network' ? r.msg : 'Please sign in again.';
    }
    viewAuth();
  }
  function gsiReady() { if (S.wantBtn) mountGoogle(); }
  function viewAuth(extra) {
    Guard.disable(); clearTimers(); clearInterval(S.hb); document.body.classList.remove('locked'); document.body.classList.add('locked');
    root().innerHTML = `<div class="auth"><div class="auth-in">
      <div class="kicker"><b>Physics 2</b><span>Heat in Systems</span></div>
      <h1>Specific heat and <i>latent</i> heat</h1>
      <p class="lead">Your teacher has set this lesson up so you can learn it on your own, the way it would go if they were sitting beside you.</p>
      ${S.authMsg ? `<div class="callout" role="alert">${esc(S.authMsg)}</div>` : ''}
      <ul class="rules"><li><span>01</span>Sign in with your own Google account. Your progress is saved and you stay signed in until you sign out.</li>
        <li><span>02</span>Copying, pasting, printing and screenshots are blocked. Each attempt is a strike. Three strikes sign you out; signing in again unlocks you.</li>
        <li><span>03</span>Concept checks are timed, one question at a time. Only correctness counts, never speed.</li>
        <li><span>04</span>After ten minutes without activity you are signed out for your own safety.</li></ul>
      <div id="gbox"></div></div></div>`;
    S.authMsg = '';
    if (CFG.DEV) { $('#gbox').innerHTML = `<div class="field"><span>Test sign-in (development only)</span><input id="devem" value="student@example.com"></div><div class="field"><span>Name</span><input id="devnm" value="Test Student"></div><button class="btn big" id="devgo">Sign in</button>`; $('#devgo').onclick = () => onCredential({ credential: 'dev:' + $('#devem').value + '|' + $('#devnm').value }); return; }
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
      <label class="field"><span>Your full name as on the class list</span><input id="nm" value="${esc(r.student.name)}" maxlength="60" autocomplete="off"></label>
      <button class="btn big" id="go">Start the lesson</button></div></div>`;
    $('#go').onclick = async () => {
      const section = ($('input[name=sec]:checked') || {}).value; const name = $('#nm').value.trim();
      if (!name) { toast('Please type your name.', true); return; }
      root().innerHTML = '<div class="spin"></div>';
      const x = await API.call('login', { idToken: S.idToken, section, name });
      if (!x.ok) { S.authMsg = x.msg || x.error; return viewAuth(); }
      begin(x);
    };
  }
  function begin(r) {
    API.setToken(r.token); localStorage.setItem('heat_token', r.token);
    S.student = r.student; S.st = r.state; S.strikes = r.strikes || 0; S.viol = r.violTotal || 0; S.idleMs = r.idleMs || 600000; S.maxStrikes = r.maxStrikes || 3; S.seed = r.student.email;
    Guard.enable({ idleMs: S.idleMs, warnMs: 60000, onStrike: onStrike, onIdleWarn: idleWarn, onIdle: () => signOut('idle'), onSuspect: (t, d) => API.call('violation', { type: t, detail: d, count: false }) });
    Guard.watermark(S.student.email);
    clearInterval(S.hb); S.hb = setInterval(heartbeat, 30000);
    shell();
    if (S.st.active) return viewCheck(LESSON.find(n => n.id === S.st.active.checkId), true);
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
  const REASONS = { copy: 'Copying is not allowed in this lesson.', cut: 'Cutting text is not allowed in this lesson.', paste: 'Pasting is not allowed. Type your answer yourself.', screenshot_key: 'Screenshots are not allowed.', screenshot_shortcut: 'Screenshot shortcuts are not allowed.', screenshot_suspected: 'A screenshot attempt was detected.', devtools_key: 'Developer tools are not allowed.', print: 'Printing is not allowed.', view_source: 'Viewing the page source is not allowed.' };
  async function onStrike(type, detail) {
    const r = await API.call('violation', { type, detail });
    if (!r || !r.ok) return;
    S.strikes = r.strikes; S.viol = r.violTotal; renderStrike();
    if (r.signedOut) { forceSignOut('You reached 3 strikes, so you were signed out. Your progress is saved. Sign in again to continue; your strikes reset.'); return; }
    modal(`<h3>Strike ${r.strikes} of ${S.maxStrikes}</h3><p>${esc(REASONS[type] || 'That action is not allowed in this lesson.')}</p><p class="note">This was recorded for your teacher. At ${S.maxStrikes} strikes you are signed out. Signing in again resets the count for this session, but the total stays on record.</p>`, [{ t: 'I understand' }]);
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
        <div class="who" id="who"></div>
        <div class="strike" id="strike" title="Strikes this session, and total on record"></div>
        <button class="btn ghost sm" id="mapbtn">Map</button><button class="btn ghost sm" id="outbtn">Sign out</button></div>
        <div class="curvebar" id="curvebar"></div></header><main id="main"></main><div id="dockhost"></div>`;
    $('#who').innerHTML = `${esc(S.student.name)}<br><span class="mono" style="font-size:10px">${esc(S.student.section)}</span>`;
    $('#mapbtn').onclick = () => viewHome();
    $('#outbtn').onclick = () => modal('<h3>Sign out?</h3><p>Your progress is saved. You will need to sign in with Google again.</p>', [{ t: 'Sign out', f: () => signOut('manual') }, { t: 'Stay', ghost: true }]);
    renderStrike(); renderCurve();
  }
  function renderStrike() {
    const el = $('#strike'); if (!el) return;
    el.className = 'strike' + (S.strikes > 0 ? ' warn' : '');
    el.innerHTML = `<span>STRIKES</span><span class="dots">${Array.from({ length: S.maxStrikes }, (_, i) => `<i class="${i < S.strikes ? 'on' : ''}"></i>`).join('')}</span><small>${S.viol} on record</small>`;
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
  function main(html) { clearTimers(); document.querySelectorAll('.stage').forEach(x => x.remove()); S.timers = []; setDock(''); const m = $('#main'); m.innerHTML = html; window.scrollTo(0, 0); return m; }

  /* ---------- navigation ---------- */
  function goCurrent() {
    if (S.st.u >= LESSON.length) return viewDone();
    go(LESSON[S.st.u].id);
  }
  function go(id) {
    const i = idxOf(id); if (i < 0) return viewHome();
    if (i > S.st.u) { toast('That part is still locked.', true); return; }
    const n = LESSON[i]; S.cur = n;
    if (n.kind === 'screen') return viewScreen(n, i);
    if (n.kind === 'builder') return viewBuilder(n, i);
    if (n.kind === 'check') return viewCheck(n);
    if (n.kind === 'upload') return viewUpload(n);
  }
  async function refreshState() { const r = await API.call('resume'); if (r && r.ok) { S.st = r.state; S.strikes = r.strikes; S.viol = r.violTotal; renderCurve(); renderStrike(); } }
  function nodeTitle(n) { return n.kind === 'check' ? CC[n.id].title + ': ' + CC[n.id].sub : n.title; }

  /* ---------- choice & home ---------- */
  function viewChoice() {
    S.cur = null;
    main(`<div class="wrap wide"><div class="kicker"><b>Welcome, ${esc(S.student.name.split(' ')[0])}</b><span>${esc(S.student.section)}</span></div>
      <h1 style="margin:12px 0 10px">Where do you want to begin?</h1>
      <p class="lead" style="font-family:var(--serif);font-size:21px;color:var(--ink2);max-width:36em">Slides 5 to 19 were already discussed in class: heat and temperature, specific heat capacity, and Q = mcΔT. You can review them first, or go straight on to the next lesson on phase changes and latent heat.</p>
      <div class="choice"><button class="opt" id="c1"><span class="mono">Option 1</span><h3>Review slides 5 to 19</h3><span>A short, relaxed refresher with a few questions. Nothing here is graded.</span></button>
      <button class="opt" id="c2"><span class="mono">Option 2</span><h3>Proceed to the next lesson</h3><span>Phase changes, latent heat, heating curves and the staircase method. Checks are graded.</span></button></div></div>`);
    $('#c1').onclick = async () => { await API.call('choose', { choice: 'review' }); S.st.choice = 'review'; viewReview(0, true); };
    $('#c2').onclick = async () => { await API.call('choose', { choice: 'continue' }); S.st.choice = 'continue'; goCurrent(); };
  }
  function viewHome() {
    S.cur = null; const u = S.st.u;
    const groups = {}; LESSON.forEach((n, i) => { (groups[n.part] = groups[n.part] || []).push([n, i]); });
    let html = `<div class="wrap wide"><div class="kicker"><b>Lesson map</b><span>${esc(S.student.section)}</span></div><h2 style="margin:10px 0 6px">Your lesson, stage by stage</h2>
      <p class="note">Finished parts can be revisited any time. Locked parts open as you pass the one before.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0"><button class="btn" id="resume">${u >= LESSON.length ? 'See summary' : 'Continue where I left off'}</button><button class="btn ghost" id="rev">Review slides 5 to 19</button></div>`;
    ['p1', 'p2', 'p3', 'p4', 'p5'].forEach(pk => {
      html += `<div class="parthead">${PARTS[pk][0]} · ${PARTS[pk][1]}</div><div class="map">`;
      (groups[pk] || []).forEach(([n, i]) => {
        const done = i < u || (n.kind === 'check' && S.st.checks[n.id] && S.st.checks[n.id].masteryPassed);
        const cur = i === u && !done, locked = i > u;
        const ck = n.kind === 'check' ? S.st.checks[n.id] : null;
        const sc = ck && ck.attempts.length ? fmtScore(ck.best) + ' / 10' : '';
        html += `<button class="mrow ${done ? 'done' : ''} ${cur ? 'cur' : ''}" data-id="${n.id}" ${locked ? 'disabled' : ''}><span class="s">${done ? '✓' : (i + 1)}</span><span class="tt"><small>${n.kind}</small>${esc(nodeTitle(n))}</span><span class="sc">${sc}</span></button>`;
      });
      html += '</div>';
    });
    html += '</div>';
    main(html);
    $('#resume').onclick = goCurrent; $('#rev').onclick = () => viewReview(0, false);
    document.querySelectorAll('.mrow').forEach(b => { b.onclick = () => go(b.dataset.id); });
  }
  function viewDone() {
    S.cur = null;
    const rows = ['cc1', 'cc2', 'cc3', 'cc4'].map(id => { const c = S.st.checks[id]; return `<tr><td>${CC[id].title}</td><td>${CC[id].sub}</td><td>${c && c.attempts.length ? fmtScore(c.best) + ' / 10' : '–'}</td></tr>`; }).join('');
    const total = ['cc1', 'cc2', 'cc3', 'cc4'].reduce((a, id) => a + ((S.st.checks[id] && S.st.checks[id].best) || 0), 0);
    main(`<div class="wrap"><div class="kicker"><b>Lesson complete</b></div><h1 style="margin:10px 0">Well done, ${esc(S.student.name.split(' ')[0])}.</h1>
      <p class="lead" style="font-family:var(--serif);font-size:21px;color:var(--ink2)">Your best attempt on each concept check is the one that counts. Your handwritten Exercises were sent to your teacher, who checks them by hand.</p>
      <table class="t"><tr><th>Check</th><th>Topic</th><th>Best score</th></tr>${rows}<tr><td colspan="2"><b>Total of best attempts</b></td><td><b>${fmtScore(total)} / 40</b></td></tr></table>
      <button class="btn ghost" id="m">Back to the map</button></div>`);
    $('#m').onclick = viewHome;
  }

  /* ---------- lesson screens ---------- */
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
  async function viewScreen(n, i) {
    const first = await API.call('enter', { nodeId: n.id });
    if (!first.ok) { toast(first.msg || 'Locked.', true); return viewHome(); }
    const done = !!first.done; let askOk = !!first.askOk || done;
    const dwell = done ? 0 : (window.DWELL[n.id] || 12);
    main(`<div class="wrap"><div class="stack">${kickerHTML(n, i)}<h2>${tx(n.title)}</h2>
      <div class="teacher"><div class="mark">T</div><div class="say"><small>Your teacher says</small>${tx(n.voice)}</div></div>
      <div class="${n.fig ? 'grid2 fig' : ''}"><div class="body">${n.body}</div>${n.fig ? `<div>${figureHTML(n.fig)}</div>` : ''}</div>
      <div id="askhost"></div></div></div>`);
    bindFigure(n.fig);
    if (n.ask) mountAsk(n, 'askhost', ok => { askOk = ok; update(); });
    let waited = 0, extra = 0;
    const prev = i > 0 && LESSON[i - 1].kind === 'screen' ? LESSON[i - 1] : null;
    setDock(`<button class="btn ghost sm" id="back" ${prev ? '' : 'disabled'}>Back</button><div class="lbl" id="lbl"></div><div class="meter"><i id="mt"></i></div><button class="btn" id="next" disabled>Continue</button>`);
    $('#back').onclick = () => prev && go(prev.id);
    function update() {
      const left = Math.max(0, Math.ceil(dwell + extra - waited)); const nx = $('#next'); if (!nx) return;
      $('#mt').style.width = (dwell ? Math.min(100, (waited / (dwell + extra)) * 100) : 100) + '%';
      if (left > 0) { nx.disabled = true; nx.textContent = 'Keep reading'; $('#lbl').textContent = 'Reading ' + left + ' s'; }
      else if (n.ask && !askOk) { nx.disabled = true; nx.textContent = 'Answer first'; $('#lbl').textContent = 'Teacher asks'; }
      else { nx.disabled = false; nx.textContent = i + 1 >= LESSON.length ? 'Finish' : 'Continue'; $('#lbl').textContent = 'Ready'; }
    }
    every(() => { if (!document.hidden && Guard.idleSeconds() < 40) { waited += 0.25; update(); } }, 250); update();
    $('#next').onclick = async () => {
      const nx = $('#next'); nx.disabled = true;
      const r = done ? { ok: true } : await API.call('advance', { nodeId: n.id });
      if (r.ok) { await refreshState(); return i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id); }
      if (r.error === 'dwell') { extra += Math.ceil((r.waitMs || 3000) / 1000) + 1; toast('Take a moment longer with this one.'); update(); }
      else { toast(r.msg || 'Could not continue.', true); update(); }
    };
  }
  function mountAsk(n, hostId, onResult) {
    const item = Widgets.BYID[n.ask]; const host = document.getElementById(hostId);
    host.innerHTML = `<section class="asking"><header><span>Teacher asks</span><span>${n.part === 'R' ? 'not graded' : 'unlocks the next screen'}</span></header><div class="in"><div id="${hostId}w"></div><div class="fbh"></div><div style="margin-top:14px"><button class="btn sm" id="${hostId}b" disabled>Check my answer</button></div></div></section>`;
    const w = Widgets.render(item, document.getElementById(hostId + 'w'), { seed: S.seed, onChange: () => { document.getElementById(hostId + 'b').disabled = !w.has(); } });
    const btn = document.getElementById(hostId + 'b'), fb = host.querySelector('.fbh');
    btn.onclick = async () => {
      btn.disabled = true; const r = await API.call('ask', { nodeId: n.id, answer: w.get() });
      if (!r.ok) { fb.innerHTML = `<div class="fb no">${esc(r.msg || 'Could not check that. Try again.')}</div>`; btn.disabled = false; return; }
      if (r.correct) { w.lock(); fb.innerHTML = `<div class="fb ok"><b>Correct.</b> ${tx(r.why || '')}</div>`; btn.style.display = 'none'; onResult(true); }
      else { fb.innerHTML = '<div class="fb no"><b>Not quite.</b> Read the text above once more, then change your answer.</div>'; btn.disabled = false; }
    };
  }

  /* ---------- review (slides 5 to 19, ungated) ---------- */
  function viewReview(i, fromChoice) {
    S.cur = { part: 'R' }; const n = REVIEW[i];
    const kick = `<div class="kicker"><b>Review</b><span>Slides 5 to 19</span><span>${i + 1} of ${REVIEW.length}</span></div>`;
    let inner;
    if (n.walk) inner = `<div class="probbox">${tx(n.walk.problem)}<span class="ref">Reference: ${esc(n.walk.ref)}</span></div><div class="walk" id="walk"></div><button class="btn sm" id="shw">Show the first line</button>`;
    else inner = `<div class="body">${n.body}</div><div id="askhost"></div>`;
    main(`<div class="wrap"><div class="stack">${kick}<h2>${tx(n.title)}</h2><div class="teacher"><div class="mark">T</div><div class="say"><small>Your teacher says</small>${tx(n.voice)}</div></div>${inner}</div></div>`);
    if (n.walk) { let k = 0; $('#shw').onclick = () => { const d = document.createElement('div'); d.className = 'ln'; d.innerHTML = n.walk.steps[k++]; $('#walk').appendChild(d); $('#shw').textContent = k < n.walk.steps.length ? 'Show the next line' : 'All lines shown'; if (k >= n.walk.steps.length) $('#shw').disabled = true; }; }
    else if (n.ask) mountAsk(n, 'askhost', () => {});
    setDock(`<button class="btn ghost sm" id="rb" ${i ? '' : 'disabled'}>Back</button><div class="lbl">Review ${i + 1} / ${REVIEW.length}</div><div class="meter"><i style="width:${((i + 1) / REVIEW.length) * 100}%"></i></div><button class="btn" id="rn">${i + 1 >= REVIEW.length ? 'Finish review' : 'Next'}</button>`);
    $('#rb').onclick = () => viewReview(i - 1); $('#rn').onclick = () => {
      if (i + 1 < REVIEW.length) return viewReview(i + 1);
      modal('<h3>Review finished</h3><p>Ready for the next lesson on phase changes and latent heat?</p>', [{ t: 'Go to the next lesson', f: goCurrent }, { t: 'Open the map', ghost: true, f: viewHome }]);
    };
  }
  function openRef(id) {
    const n = LESSON.find(x => x.id === id) || REVIEW.find(x => x.id === id); if (!n || !n.body) return;
    modal(`<div class="kicker"><b>Re-read</b></div><h3 style="margin:6px 0 10px">${tx(n.title)}</h3><div class="teacher" style="margin-top:6px"><div class="mark">T</div><div class="say">${tx(n.voice)}</div></div><div class="body">${n.body}</div>${n.fig ? `<div class="fig" style="margin-top:12px">${FIG.render(n.fig)}</div>` : ''}`, [{ t: 'Close' }]);
  }

  /* ---------- builders ---------- */
  async function viewBuilder(n, i) {
    const first = await API.call('enter', { nodeId: n.id });
    if (!first.ok) { toast(first.msg || 'Locked.', true); return viewHome(); }
    main(`<div class="wrap"><div class="stack"><div class="kicker"><b>${PARTS[n.part][0]}</b><span>${PARTS[n.part][1]}</span></div><div id="bhost"></div><div id="bnext"></div></div></div>`);
    const isDone = first.done;
    await Builder.mount($('#bhost'), n, { seed: S.seed, toast, onDone: async () => {
      await refreshState();
      $('#bnext').innerHTML = `<div class="callout"><b>Problem complete.</b> You built every step yourself.</div><button class="btn" id="bn" style="margin-top:12px">Continue</button>`;
      $('#bn').onclick = () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id));
      $('#bn').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } });
  }

  /* ---------- concept checks (timed, one at a time) ---------- */
  async function viewCheck(n, resume) {
    S.cur = n;
    if (resume) { const r = await API.call('checkState'); if (r.ok && r.active) return runner(n, r.cur, r.mode); if (r.finished) { await refreshState(); return finished(n, r); } }
    const r = await API.call('checkInfo', { checkId: n.id });
    if (!r.ok) return viewHome();
    const c = CC[n.id], st = r.state || { attempts: [], concluded: false, masteryPassed: false, tries: 0 };
    const secs = (id => Widgets.BYID[id].limit)(c.base[0]);
    let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${c.title}</b><span>${esc(c.sub)}</span></div><h2>${esc(c.sub)}</h2>`;
    html += `<div class="card ink"><p style="margin-top:0"><b>5 questions, 10 points.</b> One question at a time, each with its own countdown.</p><ul class="note" style="padding-left:1.2em;margin:0"><li>The clock keeps running if you switch tabs or refresh.</li><li>A question you do not lock in before time runs out scores zero.</li><li>Only correctness counts. Answering faster earns no extra points.</li><li>Questions are matching, sorting, ordering, labeling and typed answers, not only multiple choice.</li></ul></div>`;
    if (st.attempts.length) html += `<div class="card"><div class="mono">Your attempts</div>${st.attempts.map((a, k) => `<div style="margin-top:6px">Attempt ${k + 1}: <b>${fmtScore(a.score)} / 10</b></div>`).join('')}<div style="margin-top:6px" class="note">The higher attempt counts as your grade.</div></div>`;
    if (st.masteryPassed && st.concluded) html += `<div class="callout"><b>Mastery pass complete.</b> The next part is open.</div>`;
    html += `<div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div>`;
    if (r.reveal) html += revealHTML(n, r.reveal);
    html += '</div></div>';
    main(html);
    const acts = $('#acts'); const add = (t, f, ghost) => { const b = document.createElement('button'); b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = t; b.onclick = f; acts.appendChild(b); };
    const i = idxOf(n.id);
    if (st.masteryPassed && st.concluded) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
    else if (!st.concluded) { add(st.attempts.length ? 'Start second attempt' : 'Start attempt 1', () => startCheck(n, 'graded')); if (st.attempts.length) add('Skip the second attempt and see the answers', async () => { const x = await API.call('checkDecline', { checkId: n.id }); if (x.ok) { S.st = x.state; viewCheck(n); } }, true); }
    else add('Start the mastery pass', () => startCheck(n, 'mastery'));
    add('Back to the map', viewHome, true);
  }
  function revealHTML(n, reveal) {
    const ids = CC[n.id].base;
    return `<div class="card"><div class="mono">Answers and explanations</div>${ids.map((id, k) => { const it = Widgets.BYID[id], r = reveal[id]; const stt = r.score == null ? '' : r.score >= .999 ? '<span class="st ok">Full marks</span>' : r.score > 0 ? '<span class="st no">Partly correct</span>' : '<span class="st no">Missed</span>';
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
    stage.innerHTML = `<div class="stage-top"><div class="row"><div class="mono" id="qlbl"></div><div class="timer" id="tm"><i></i></div><div class="secs" id="secs"></div></div></div>
      <div class="stage-in"><div class="qno" id="qno"></div><div id="qhost"></div></div>
      <div class="lockbar"><div class="in"><div class="hint" id="hint"></div><button class="btn big" id="lock" disabled>Lock in answer</button></div></div>`;
    document.body.appendChild(stage);
    let widget = null, deadline = 0, total = 1, locking = false, curQ = null;
    function showItem(c) {
      curQ = c; locking = false; const item = Widgets.BYID[c.qid];
      $('#qlbl', stage).textContent = n ? CC[n.id].title + (mode === 'mastery' ? ' · mastery pass' : '') : '';
      $('#qno', stage).textContent = `Question ${c.idx + 1} of ${c.total}` + (mode === 'mastery' ? ' · not graded' : '');
      $('#hint', stage).textContent = mode === 'mastery' ? 'Get all five right to pass.' : 'Answers stay hidden until your attempts are done.';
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
      if (r.finished) { stage.remove(); clearTimers(); await refreshState(); return finished(n, r); }
      if (r.cur) showItem(r.cur);
    }
    $('#lock', stage).onclick = () => lock(false);
    showItem(cur);
  }
  function finished(n, r) {
    n = n || LESSON.find(x => x.id === r.checkId); S.st.active = null;
    const c = CC[n.id]; const i = idxOf(n.id);
    let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${c.title}</b><span>${r.mode === 'mastery' ? 'mastery pass' : 'attempt ' + r.attemptNo}</span></div>`;
    if (r.mode === 'graded') {
      html += `<div class="score">${fmtScore(r.score)}<small> / ${r.max}</small></div>`;
      if (r.perfect) html += `<p class="lead" style="font-family:var(--serif);font-size:22px">Perfect. That counts as your mastery pass, so the next part is open.</p>`;
      else if (!r.concluded) html += `<p class="lead" style="font-family:var(--serif);font-size:22px">The correct answers stay hidden for now. Do you want a second attempt? The higher of your two scores is the one that counts.</p>`;
      else html += `<p class="lead" style="font-family:var(--serif);font-size:22px">Your best score is <b>${fmtScore(r.best)} / 10</b>. Study the answers below, then pass the ungraded mastery pass with every answer correct to open the next part.</p>`;
      html += `<div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div>`;
      if (r.reveal) html += revealHTML(n, r.reveal);
    } else {
      const flags = r.perItem || {};
      if (r.passed) html += `<div class="score" style="color:var(--ok)">Passed</div><p class="lead" style="font-family:var(--serif);font-size:22px">Every answer correct. The next part is open.</p><div id="acts"></div>`;
      else {
        html += `<div class="score">${Object.values(flags).filter(Boolean).length}<small> / 5 correct</small></div><p class="lead" style="font-family:var(--serif);font-size:22px">Not all correct yet. Re-read the parts below, then try again with fresh questions.</p>`;
        html += `<div class="card">${Object.keys(flags).map(q => { const it = Widgets.BYID[q]; return `<div class="rev"><span class="st ${flags[q] ? 'ok' : 'no'}">${flags[q] ? 'Correct' : 'Not yet'}</span><div style="margin:4px 0">${tx((it.type === 'ar' ? it.assertion : (it.prompt || '').replace(/\{\d+\}/g, '____')))}</div>${flags[q] ? '' : `<button class="link" data-ref="${esc(it.ref)}">Re-read the part this comes from</button>`}</div>`; }).join('')}</div><div id="acts" style="display:flex;gap:10px;flex-wrap:wrap"></div>`;
      }
    }
    html += '</div></div>';
    main(html);
    document.querySelectorAll('[data-ref]').forEach(b => { b.onclick = () => openRef(b.dataset.ref); });
    const acts = $('#acts'); const add = (t, f, g) => { const b = document.createElement('button'); b.className = 'btn' + (g ? ' ghost' : ''); b.textContent = t; b.onclick = f; acts.appendChild(b); };
    if (r.mode === 'graded') {
      if (!r.concluded) { add('Yes, second attempt', () => startCheck(n, 'graded')); add('No, show me the answers', async () => { const x = await API.call('checkDecline', { checkId: n.id }); if (x.ok) { S.st = x.state; viewCheck(n); } }, true); }
      else if (r.perfect) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
      else add('Start the mastery pass', () => startCheck(n, 'mastery'));
    } else if (r.passed) add('Continue', () => (i + 1 >= LESSON.length ? viewDone() : go(LESSON[i + 1].id)));
    else add('Try again with new questions', () => startCheck(n, 'mastery'));
    add('Back to the map', viewHome, true);
  }

  /* ---------- exercises upload ---------- */
  async function viewUpload(n) {
    const first = await API.call('enter', { nodeId: n.id });
    if (!first.ok) { toast(first.msg || 'Locked.', true); return viewHome(); }
    const ex = (S.st.upload && S.st.upload.ex) || {}; const loc = {};
    n.exercises.forEach(e => { loc[e.id] = { pages: ex[e.id] ? ex[e.id].pages : 0, thumbs: {}, answer: ex[e.id] ? ex[e.id].answer : '', checklist: ex[e.id] ? ex[e.id].checklist : false }; });
    let html = `<div class="wrap"><div class="stack"><div class="kicker"><b>${PARTS.p5[0]}</b><span>${PARTS.p5[1]}</span></div><h2>Solve these on paper, then upload</h2>
      <div class="teacher"><div class="mark">T</div><div class="say"><small>Your teacher says</small>Now it is all you. Write the full solution by hand: Given, Required, Solution and Answer, with units on every line. Take a clear photo of each page. I check these myself, so neatness and reasoning count.</div></div>`;
    n.exercises.forEach((e, k) => {
      html += `<section class="ex" id="ex_${e.id}"><header><span>Exercise ${k + 1}</span><span class="st" id="st_${e.id}"></span></header><div class="in">
        <div class="probbox" style="font-size:19px">${tx(e.text)}</div>
        ${e.special ? `<div class="must"><b>Required in your Given</b>${tx(e.special)}</div>` : ''}
        <div class="mono" style="margin-top:14px">Before you upload, confirm</div>
        ${e.checklist.map((c, j) => `<label class="chk"><input type="checkbox" data-ck="${e.id}" data-j="${j}"><span>${tx(c)}</span></label>`).join('')}
        <label class="field"><span>Your final answer in joules (plain number)</span><input class="num-in" id="ans_${e.id}" inputmode="decimal" autocomplete="off" placeholder="type a number" value="${esc(loc[e.id].answer)}"></label>
        <div class="mono">Photos of your handwritten solution (up to 4 pages)</div>
        <div class="thumbs" id="th_${e.id}"></div>
        <input type="file" accept="image/*" id="fi_${e.id}" class="hidden"></div></section>`;
    });
    html += `<div class="card ink"><p style="margin:0 0 10px" id="subtxt"></p><button class="btn big" id="sub" disabled>Submit both exercises</button></div></div></div>`;
    main(html);
    let target = { ex: null, page: 1 };
    function thumbs(id) {
      const box = $('#th_' + id); const L = loc[id]; let h = '';
      for (let p = 1; p <= Math.min(4, L.pages + 1); p++) {
        if (p <= L.pages) h += `<button class="thumb" data-t="${id}" data-p="${p}" style="${L.thumbs[p] ? `background-image:url(${L.thumbs[p]})` : 'background:#E8E1D1'}"><span>page ${p} · replace</span></button>`;
        else h += `<button class="addpage" data-a="${id}" data-p="${p}">+ add<br>page ${p}</button>`;
      }
      box.innerHTML = h;
      box.querySelectorAll('[data-t],[data-a]').forEach(b => b.onclick = () => { target = { ex: id, page: Number(b.dataset.p) }; $('#fi_' + id).click(); });
      $('#st_' + id).textContent = L.pages ? L.pages + ' photo' + (L.pages > 1 ? 's' : '') + ' uploaded' : 'no photo yet';
    }
    function refresh() {
      const ok = n.exercises.every(e => loc[e.id].pages > 0 && String(loc[e.id].answer).trim() && loc[e.id].checklist);
      $('#sub').disabled = !ok;
      $('#subtxt').textContent = S.st.upload && S.st.upload.submittedAt ? 'Submitted ' + S.st.upload.submittedAt + '. You can still add pages and submit again.' : ok ? 'Everything is ready. Submit when you are happy with your photos.' : 'Each exercise needs the checklist confirmed, a typed answer, and at least one photo.';
    }
    async function saveMeta(id) { await API.call('upload', { exId: id, answer: String(loc[id].answer), checklist: !!loc[id].checklist }); }
    n.exercises.forEach(e => {
      thumbs(e.id);
      const cks = Array.from(document.querySelectorAll(`[data-ck="${e.id}"]`));
      if (loc[e.id].checklist) cks.forEach(c => { c.checked = true; });
      cks.forEach(c => c.onchange = () => { loc[e.id].checklist = cks.every(x => x.checked); saveMeta(e.id); refresh(); });
      const a = $('#ans_' + e.id); a.oninput = () => { loc[e.id].answer = a.value; refresh(); }; a.onchange = () => saveMeta(e.id);
      $('#fi_' + e.id).onchange = async (ev) => {
        const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
        toast('Uploading page ' + target.page + '…');
        try {
          const { b64, thumb } = await compress(f);
          const r = await API.call('upload', { exId: e.id, page: target.page, mime: 'image/jpeg', data: b64, answer: String(loc[e.id].answer), checklist: !!loc[e.id].checklist });
          if (!r.ok) { toast(r.msg || 'Upload failed. Try again.', true); return; }
          loc[e.id].pages = Math.max(loc[e.id].pages, target.page); loc[e.id].thumbs[target.page] = thumb; thumbs(e.id); refresh(); toast('Page uploaded.');
        } catch (x) { toast('That photo could not be read. Try another.', true); }
      };
    });
    refresh();
    $('#sub').onclick = async () => {
      $('#sub').disabled = true; for (const e of n.exercises) await saveMeta(e.id);
      const r = await API.call('uploadFinish');
      if (!r.ok) { toast(r.msg || 'Could not submit.', true); refresh(); return; }
      S.st = r.state; await refreshState(); modal('<h3>Submitted</h3><p>Your handwritten solutions were sent to your teacher. Well done finishing the lesson.</p>', [{ t: 'See my summary', f: viewDone }]);
    };
  }
  function compress(file) {
    return new Promise((res, rej) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1800, s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL('image/jpeg', 0.82); const t = document.createElement('canvas'); const ts = 160 / Math.max(c.width, c.height); t.width = Math.round(c.width * ts); t.height = Math.round(c.height * ts);
        t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); URL.revokeObjectURL(url); res({ b64: out.split(',')[1], thumb: t.toDataURL('image/jpeg', 0.6) });
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); }; img.src = url;
    });
  }
  return { boot, gsiReady, S };
})();
document.addEventListener('DOMContentLoaded', () => App.boot());
