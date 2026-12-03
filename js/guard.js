// Safeguards. These raise the cost of copying, pasting and screenshots; the answer key itself never reaches the browser.
window.Guard = (() => {
  let on = false, onStrike = () => {}, onIdleWarn = () => {}, onIdle = () => {}, onSuspect = () => {};
  let idleMs = 600000, warnMs = 60000, lastAct = Date.now(), warned = false, tick = null, lastStrike = 0, comboAt = 0, wmEmail = '', wmTimer = null, suspectLogged = false;
  const coarse = () => window.matchMedia && matchMedia('(pointer:coarse)').matches;
  const inField = t => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
  function strike(type, detail) {
    if (!on) return;
    const n = Date.now(); if (n - lastStrike < 1800) return;
    lastStrike = n; onStrike(type, detail || '');
  }
  const stop = e => { e.preventDefault(); e.stopPropagation(); };
  function clipboardScrub() { try { navigator.clipboard && navigator.clipboard.writeText('Screenshots and copying are disabled in this lesson.').catch(() => {}); } catch (e) {} }
  const H = {
    copy: e => { stop(e); strike('copy'); },
    cut: e => { stop(e); strike('cut'); },
    paste: e => { stop(e); strike('paste'); },
    contextmenu: e => { stop(e); },
    selectstart: e => { if (!inField(e.target)) e.preventDefault(); },
    dragstart: e => { e.preventDefault(); },
    drop: e => { if (inField(e.target)) { stop(e); strike('paste', 'drop'); } else e.preventDefault(); },
    beforeinput: e => { if (/^insertFromPaste|^insertFromDrop|^insertFromYank|^insertReplacementText|^insertFromPasteAsQuotation/.test(e.inputType || '')) { stop(e); strike('paste', e.inputType); } },
    keydown: e => {
      if (!on) return;
      const k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (e.metaKey && e.shiftKey) comboAt = Date.now();
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') { stop(e); strike('screenshot_key'); clipboardScrub(); return; }
      if (e.metaKey && e.shiftKey && ['Digit3', 'Digit4', 'Digit5', 'Digit6'].indexOf(e.code) >= 0) { stop(e); strike('screenshot_shortcut', 'mac'); return; }
      if (e.metaKey && e.shiftKey && k === 's') { stop(e); strike('screenshot_shortcut', 'win'); return; }
      if (e.key === 'F12' || (mod && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) >= 0) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) >= 0)) { stop(e); strike('devtools_key'); return; }
      if (mod && ['c', 'x', 'v'].indexOf(k) >= 0) { stop(e); strike(k === 'c' ? 'copy' : k === 'x' ? 'cut' : 'paste', 'keyboard'); return; }
      if (mod && ['p'].indexOf(k) >= 0) { stop(e); strike('print'); return; }
      if (mod && ['u', 's', 'a', 'f', 'g'].indexOf(k) >= 0 && !(k === 'a' && inField(e.target)) && !(k === 'f')) { stop(e); if (k === 'u') strike('view_source'); return; }
    },
    keyup: e => { if (on && (e.key === 'PrintScreen' || e.code === 'PrintScreen')) { strike('screenshot_key'); clipboardScrub(); } },
    blur: () => {
      if (!on) return;
      if (Date.now() - comboAt < 1500) strike('screenshot_suspected', 'focus lost during a capture shortcut');
      showCover(true);
    },
    focus: () => { if (on) showCover(false); },
    vis: () => { if (on) showCover(document.hidden); },
    beforeprint: () => { strike('print'); },
    act: () => { if (!warned) lastAct = Date.now(); }
  };
  function showCover(v) { const c = document.getElementById('cover'); if (!c) return; if (v) c.classList.remove('hidden'); else if (!devtoolsOpen()) c.classList.add('hidden'); }
  function devtoolsOpen() {
    if (coarse()) return false;
    const w = window.outerWidth - window.innerWidth, h = window.outerHeight - window.innerHeight;
    return w > 240 || h > 300;
  }
  function loop() {
    if (!on) return;
    const idle = Date.now() - lastAct;
    if (idle >= idleMs) { on && onIdle(); return; }
    if (idle >= idleMs - warnMs) { if (!warned) { warned = true; } onIdleWarn(Math.ceil((idleMs - idle) / 1000)); }
    if (devtoolsOpen()) {
      const c = document.getElementById('cover'); if (c) { c.querySelector('.cover-t').textContent = 'Close the side panel'; c.querySelector('p').textContent = 'Developer tools or a side panel changed the window size. Close it to continue.'; c.classList.remove('hidden'); }
      if (!suspectLogged) { suspectLogged = true; onSuspect('devtools_suspected', 'window size difference'); }
    } else if (!document.hidden && document.hasFocus()) {
      const c = document.getElementById('cover'); if (c && !c.classList.contains('hidden') && c.querySelector('.cover-t').textContent !== 'Paused') { c.classList.add('hidden'); }
    }
  }
  function enable(o) {
    if (on) return; on = true; onStrike = o.onStrike; onIdleWarn = o.onIdleWarn; onIdle = o.onIdle; onSuspect = o.onSuspect || (() => {});
    idleMs = o.idleMs || idleMs; warnMs = o.warnMs || warnMs; lastAct = Date.now(); warned = false; suspectLogged = false;
    const d = document;
    ['copy', 'cut', 'paste', 'contextmenu', 'selectstart', 'dragstart', 'drop', 'beforeinput'].forEach(n => d.addEventListener(n, H[n], true));
    d.addEventListener('keydown', H.keydown, true); d.addEventListener('keyup', H.keyup, true);
    window.addEventListener('blur', H.blur); window.addEventListener('focus', H.focus); d.addEventListener('visibilitychange', H.vis);
    window.addEventListener('beforeprint', H.beforeprint);
    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart', 'input'].forEach(n => d.addEventListener(n, H.act, { passive: true, capture: true }));
    document.getElementById('cover-btn').onclick = () => { window.focus(); if (!devtoolsOpen()) document.getElementById('cover').classList.add('hidden'); };
    tick = setInterval(loop, 1000);
    document.body.classList.add('locked');
  }
  function disable() {
    if (!on) return; on = false;
    const d = document;
    ['copy', 'cut', 'paste', 'contextmenu', 'selectstart', 'dragstart', 'drop', 'beforeinput'].forEach(n => d.removeEventListener(n, H[n], true));
    d.removeEventListener('keydown', H.keydown, true); d.removeEventListener('keyup', H.keyup, true);
    window.removeEventListener('blur', H.blur); window.removeEventListener('focus', H.focus); d.removeEventListener('visibilitychange', H.vis);
    window.removeEventListener('beforeprint', H.beforeprint);
    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart', 'input'].forEach(n => d.removeEventListener(n, H.act, { passive: true, capture: true }));
    clearInterval(tick); clearInterval(wmTimer);
    const c = document.getElementById('cover'); if (c) c.classList.add('hidden');
    const w = document.getElementById('wm'); if (w) w.style.backgroundImage = 'none';
  }
  function stillHere() { warned = false; lastAct = Date.now(); }
  function idleSeconds() { return (Date.now() - lastAct) / 1000; }
  function watermark(email) {
    wmEmail = email; const el = document.getElementById('wm'); if (!el) return;
    const paint = () => {
      const t = (wmEmail + '  ' + new Date().toISOString().slice(0, 16).replace('T', ' ')).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="190"><text x="0" y="110" transform="rotate(-24 180 95)" font-family="monospace" font-size="15" fill="#000">${t}</text></svg>`;
      el.style.backgroundImage = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
      el.style.backgroundPosition = Math.floor(Math.random() * 180) + 'px ' + Math.floor(Math.random() * 95) + 'px';
    };
    paint(); clearInterval(wmTimer); wmTimer = setInterval(paint, 15000);
  }
  return { enable, disable, stillHere, idleSeconds, watermark, strike };
})();
