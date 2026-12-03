// Safeguards. These raise the cost of copying, pasting and screenshots; the answer key itself never reaches the browser.
window.Guard = (() => {
  let on = false, onStrike = () => {}, onIdleWarn = () => {}, onIdle = () => {}, onSuspect = () => {};
  let idleMs = 600000, warnMs = 60000, lastAct = Date.now(), warned = false, tick = null, lastStrike = 0, comboAt = 0, wmEmail = '', wmTimer = null, suspectLogged = false, hold = false, releasedAt = 0, armedAt = 0, splitTicks = 0, splitFlagged = false;
  const coarse = () => window.matchMedia && matchMedia('(pointer:coarse)').matches;
  const inField = t => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
  function strike(type, detail) {
    if (!on) return;
    const n = Date.now(); if (n - lastStrike < 1800) return;
    lastStrike = n; onStrike(type, detail || '');
  }
  const stop = e => { e.preventDefault(); e.stopPropagation(); };
  const isMac = () => /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const isModKey = k => k === 'Meta' || k === 'Shift' || k === 'Control' || k === 'OS';
  function comboName(e, key) {
    const m = isMac(), p = [];
    if (e.ctrlKey) p.push(m ? 'Control' : 'Ctrl');
    if (e.metaKey) p.push(m ? 'Cmd' : 'Windows');
    if (e.altKey) p.push(m ? 'Option' : 'Alt');
    if (e.shiftKey) p.push('Shift');
    p.push(key);
    return p.join('+');
  }
  // Returns the name of a screenshot, snipping or screen recording shortcut, or '' if the key press is not one.
  function captureCombo(e) {
    const k = (e.key || '').toLowerCase(), code = e.code || '', win = !isMac();
    const letter = code.indexOf('Key') === 0 ? code.slice(3).toLowerCase() : k;
    if (e.metaKey && e.shiftKey && /^Digit[3-6]$/.test(code)) return comboName(e, code.slice(5));
    if (e.metaKey && e.shiftKey && (k === 's' || letter === 's')) return comboName(e, 'S');
    if (e.ctrlKey && e.shiftKey && !e.altKey && k === 's') return comboName(e, 'S');
    if (win && e.metaKey && e.shiftKey && (letter === 'r' || letter === 't')) return comboName(e, letter.toUpperCase());
    if (win && e.metaKey && e.altKey && letter === 'r') return comboName(e, 'R');
    if (win && e.metaKey && !e.shiftKey && !e.ctrlKey && !e.altKey && letter === 'g') return comboName(e, 'G');
    if (e.ctrlKey && e.altKey && e.shiftKey && letter === 'r') return comboName(e, 'R');
    return '';
  }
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
      if (e.metaKey && e.shiftKey) { comboAt = Date.now(); holdCover(); }
      if (isModKey(e.key)) { if (e.metaKey && e.shiftKey && !e.altKey) armedAt = Date.now(); else if (e.altKey) armedAt = 0; }
      else armedAt = 0;
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') { stop(e); holdCover(); strike('screenshot_key', comboName(e, 'PrintScreen')); clipboardScrub(); return; }
      const cap = captureCombo(e);
      if (cap) { stop(e); holdCover(); strike('screenshot_shortcut', cap); return; }
      if (e.key === 'F12' || (mod && e.shiftKey && ['i', 'j', 'c', 'k'].indexOf(k) >= 0) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].indexOf(k) >= 0)) { stop(e); strike('devtools_key'); return; }
      if (mod && ['c', 'x', 'v'].indexOf(k) >= 0) { stop(e); strike(k === 'c' ? 'copy' : k === 'x' ? 'cut' : 'paste', 'keyboard'); return; }
      if (mod && ['p'].indexOf(k) >= 0) { stop(e); strike('print'); return; }
      if (mod && ['u', 's', 'a', 'f', 'g'].indexOf(k) >= 0 && !(k === 'a' && inField(e.target)) && !(k === 'f')) { stop(e); if (k === 'u') strike('view_source'); return; }
    },
    keyup: e => {
      if (!on) return;
      if (e.key === 'Meta' || e.key === 'Shift' || e.key === 'Control' || e.key === 'PrintScreen' || e.code === 'PrintScreen') releasedAt = Date.now();
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') { holdCover(); strike('screenshot_key', comboName(e, 'PrintScreen')); clipboardScrub(); }
      // Cmd/Windows+Shift was released and the page never received a third key: the operating system took it, as it does for capture shortcuts.
      if (armedAt && (e.key === 'Meta' || e.key === 'Shift' || e.key === 'OS')) {
        const recent = Date.now() - armedAt < 5000; armedAt = 0;
        if (recent) strike('screenshot_suspected', (isMac() ? 'Cmd' : 'Windows') + '+Shift');
      }
    },
    ptr: () => { if (hold && Date.now() - releasedAt > 700) { hold = false; showCover(false); } },
    blur: () => {
      if (!on) return;
      armedAt = 0;
      if (Date.now() - comboAt < 1500) strike('screenshot_suspected', (isMac() ? 'Cmd' : 'Windows') + '+Shift');
      showCover(true);
    },
    focus: () => { armedAt = 0; if (on && !hold) showCover(false); },
    disarm: () => { armedAt = 0; },
    touch: e => { if (on && e.touches && e.touches.length >= 3) { holdCover(); strike('screenshot_gesture', 'Three-finger touch'); } },
    vis: () => { if (on) showCover(document.hidden); },
    beforeprint: () => { strike('print'); },
    act: () => { if (!warned) lastAct = Date.now(); }
  };
  // The operating system handles most screenshot shortcuts before the page can see the last key, so the page is hidden as soon as the first
  // part of the shortcut (the modifier keys) goes down. It stays hidden until the pointer moves again after the keys are released, which
  // also covers the drag-to-select step of a region capture.
  function holdCover() {
    hold = true; releasedAt = Date.now() + 3000;
    const c = document.getElementById('cover'); if (!c) return;
    c.querySelector('.cover-t').textContent = 'Paused'; c.querySelector('p').textContent = 'The lesson is hidden while a screenshot shortcut is in use. Move the mouse or press Resume to continue.';
    c.classList.remove('hidden');
  }
  function showCover(v) { const c = document.getElementById('cover'); if (!c) return; if (v) c.classList.remove('hidden'); else if (!hold && !devtoolsOpen()) c.classList.add('hidden'); }
  function devtoolsOpen() {
    if (coarse()) return false;
    const w = window.outerWidth - window.innerWidth, h = window.outerHeight - window.innerHeight;
    return w > 240 || h > 300;
  }
  // Phones and tablets only: the browser is using clearly less than the whole screen, as in split screen or a floating window.
  // The larger of the page size and the window size is used, so that zooming does not count.
  function splitScreen() {
    if (!coarse()) return false;
    const el = document.documentElement, sc = window.screen;
    const type = (sc.orientation && sc.orientation.type) || (Math.abs(window.orientation || 0) === 90 ? 'landscape' : 'portrait');
    const long = Math.max(sc.width, sc.height), short = Math.min(sc.width, sc.height), land = type.indexOf('landscape') === 0;
    const w = Math.max(el.clientWidth, window.outerWidth || 0), h = Math.max(el.clientHeight, window.outerHeight || 0);
    return w < (land ? long : short) * 0.8 || h < (land ? short : long) * 0.65;
  }
  function checkSplit() {
    if (document.hidden || inField(document.activeElement)) { splitTicks = 0; return; }   // an on-screen keyboard can shrink the page
    if (!splitScreen()) { splitTicks = 0; splitFlagged = false; return; }
    splitTicks += 1;
    // It must last for two checks in a row (about 2 seconds), and one episode counts once.
    if (splitTicks >= 2 && !splitFlagged) { splitFlagged = true; strike('split_screen'); }
  }
  function loop() {
    if (!on) return;
    checkSplit();
    const idle = Date.now() - lastAct;
    if (idle >= idleMs) { on && onIdle(); return; }
    if (idle >= idleMs - warnMs) { if (!warned) { warned = true; } onIdleWarn(Math.ceil((idleMs - idle) / 1000)); }
    if (devtoolsOpen()) {
      const c = document.getElementById('cover'); if (c) { c.querySelector('.cover-t').textContent = 'Close the side panel'; c.querySelector('p').textContent = 'Developer tools or a side panel changed the window size. Close it to continue.'; c.classList.remove('hidden'); }
      if (!suspectLogged) { suspectLogged = true; onSuspect('devtools_suspected', 'window size difference'); }
    } else if (!hold && !document.hidden && document.hasFocus()) {
      const c = document.getElementById('cover'); if (c && !c.classList.contains('hidden') && c.querySelector('.cover-t').textContent !== 'Paused') { c.classList.add('hidden'); }
    }
  }
  function enable(o) {
    if (on) return; on = true; onStrike = o.onStrike; onIdleWarn = o.onIdleWarn; onIdle = o.onIdle; onSuspect = o.onSuspect || (() => {});
    splitTicks = 0; splitFlagged = false; idleMs = o.idleMs || idleMs; warnMs = o.warnMs || warnMs; lastAct = Date.now(); warned = false; suspectLogged = false;
    const d = document;
    ['copy', 'cut', 'paste', 'contextmenu', 'selectstart', 'dragstart', 'drop', 'beforeinput'].forEach(n => d.addEventListener(n, H[n], true));
    d.addEventListener('keydown', H.keydown, true); d.addEventListener('keyup', H.keyup, true);
    window.addEventListener('blur', H.blur); window.addEventListener('focus', H.focus); d.addEventListener('visibilitychange', H.vis);
    window.addEventListener('beforeprint', H.beforeprint);
    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart', 'input'].forEach(n => d.addEventListener(n, H.act, { passive: true, capture: true }));
    document.getElementById('cover-btn').onclick = () => { window.focus(); hold = false; if (!devtoolsOpen()) document.getElementById('cover').classList.add('hidden'); };
    d.addEventListener('pointermove', H.ptr, true); d.addEventListener('pointerdown', H.ptr, true);
    d.addEventListener('pointerdown', H.disarm, true); d.addEventListener('wheel', H.disarm, { passive: true, capture: true });
    d.addEventListener('touchstart', H.touch, { passive: true, capture: true });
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
    d.removeEventListener('pointermove', H.ptr, true); d.removeEventListener('pointerdown', H.ptr, true); hold = false;
    d.removeEventListener('pointerdown', H.disarm, true); d.removeEventListener('wheel', H.disarm, { passive: true, capture: true });
    d.removeEventListener('touchstart', H.touch, { passive: true, capture: true }); armedAt = 0;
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
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="300"><text x="20" y="170" transform="rotate(-24 280 150)" font-family="monospace" font-size="13" fill="#000">${t}</text></svg>`;
      el.style.backgroundImage = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
      el.style.backgroundPosition = Math.floor(Math.random() * 280) + 'px ' + Math.floor(Math.random() * 150) + 'px';
    };
    paint(); clearInterval(wmTimer); wmTimer = setInterval(paint, 60000);
  }
  return { enable, disable, stillHere, idleSeconds, watermark, strike };
})();
