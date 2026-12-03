// Drag and drop with pointer events (mouse and touch) plus tap-to-select then tap-to-place.
window.DnD = function (root, opts) {
  opts = opts || {};
  let sel = null, locked = false, drag = null;
  const chips = () => Array.from(root.querySelectorAll('.chip'));
  const tray = () => root.querySelector('.tray');
  const cap = s => (s.dataset.cap ? Number(s.dataset.cap) : Infinity);
  function place(chip, target) {
    if (locked || !target) return;
    if (target.classList.contains('slot')) {
      const c = cap(target);
      const inside = Array.from(target.querySelectorAll(':scope > .chip')).filter(x => x !== chip);
      if (inside.length >= c) inside.forEach(x => tray().appendChild(x));
      target.appendChild(chip);
    } else tray().appendChild(chip);
    chip.classList.remove('sel'); sel = null;
    root.querySelectorAll('.slot').forEach(s => { const ph = s.querySelector('.ph'); if (ph) ph.style.display = s.querySelector('.chip') ? 'none' : ''; });
    opts.onChange && opts.onChange();
  }
  function targetAt(x, y) {
    const el = document.elementFromPoint(x, y); if (!el) return null;
    const s = el.closest('.slot'); if (s && root.contains(s)) return s;
    const t = el.closest('.tray'); if (t && root.contains(t)) return t;
    return null;
  }
  function clearOver() { root.querySelectorAll('.slot.over').forEach(s => s.classList.remove('over')); }
  function onMove(e) {
    const d = drag; if (!d || (d.id != null && e.pointerId !== d.id)) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 7) {
      d.moved = true; const g = d.chip.cloneNode(true); g.className = 'chip dragghost'; g.style.width = d.chip.offsetWidth + 'px'; g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
      document.body.appendChild(g); d.ghost = g; d.chip.classList.add('drag');
    }
    if (d.moved) {
      d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px';
      clearOver(); const t = targetAt(e.clientX, e.clientY); if (t && t.classList.contains('slot')) t.classList.add('over');
    }
  }
  function finish(e, cancel) {
    const d = drag; if (!d) return; drag = null;
    document.removeEventListener('pointermove', onMove, true); document.removeEventListener('pointerup', onUp, true); document.removeEventListener('pointercancel', onCancel, true);
    window.removeEventListener('blur', onCancel); document.removeEventListener('visibilitychange', onCancel);
    clearOver(); if (d.ghost) d.ghost.remove(); d.chip.classList.remove('drag');
    if (cancel || locked) return;
    if (d.moved) place(d.chip, targetAt(e.clientX, e.clientY));
    else { const chip = d.chip; if (sel === chip) { chip.classList.remove('sel'); sel = null; } else { if (sel) sel.classList.remove('sel'); sel = chip; chip.classList.add('sel'); } }
  }
  const onUp = e => finish(e, false), onCancel = e => finish(e || {}, true);
  function bindChip(chip) {
    chip.tabIndex = 0;
    chip.addEventListener('pointerdown', e => {
      if (locked || e.button > 0) return;
      if (drag) finish({}, true);
      drag = { chip, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, id: e.pointerId };
      document.addEventListener('pointermove', onMove, true); document.addEventListener('pointerup', onUp, true); document.addEventListener('pointercancel', onCancel, true);
      window.addEventListener('blur', onCancel); document.addEventListener('visibilitychange', onCancel);
    });
    chip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (sel) sel.classList.remove('sel'); sel = chip; chip.classList.add('sel'); } });
  }
  function bindTarget(t) {
    t.addEventListener('click', e => { if (locked) return; if (e.target.closest('.chip')) return; if (sel) place(sel, t); });
    t.tabIndex = t.classList.contains('slot') ? 0 : -1;
    t.addEventListener('keydown', e => { if ((e.key === 'Enter') && sel) place(sel, t); });
  }
  chips().forEach(bindChip);
  root.querySelectorAll('.slot,.tray').forEach(bindTarget);
  return {
    chips, lock() { finish({}, true); locked = true; root.classList.add('is-locked'); }, destroy() { finish({}, true); },
    slotIds() { const o = {}; root.querySelectorAll('.slot').forEach(s => { o[s.dataset.slot] = Array.from(s.querySelectorAll(':scope > .chip')).map(c => c.dataset.id); }); return o; },
    mark(map) { root.querySelectorAll('.slot').forEach(s => { s.classList.toggle('bad', map && map[s.dataset.slot] === false); }); },
    fill(map) { Object.keys(map).forEach(sid => { const s = root.querySelector('.slot[data-slot="' + sid + '"]'); (map[sid] || []).forEach(cid => { const c = root.querySelector('.chip[data-id="' + cid + '"]'); if (s && c) place(c, s); }); }); }
  };
};

// Remove any drag preview left on screen (for example after a question changes mid-drag).
window.DnD.sweep = () => { document.querySelectorAll('.dragghost').forEach(g => g.remove()); document.querySelectorAll('.chip.drag').forEach(c => c.classList.remove('drag')); };
