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
  function bindChip(chip) {
    chip.tabIndex = 0;
    chip.addEventListener('pointerdown', e => {
      if (locked || e.button > 0) return;
      drag = { chip, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, id: e.pointerId };
      chip.setPointerCapture && chip.setPointerCapture(e.pointerId);
    });
    chip.addEventListener('pointermove', e => {
      if (!drag || drag.chip !== chip) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 7) {
        drag.moved = true; const g = chip.cloneNode(true); g.className = 'chip dragghost'; g.style.width = chip.offsetWidth + 'px'; document.body.appendChild(g); drag.ghost = g; chip.classList.add('drag');
      }
      if (drag.moved) {
        drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
        root.querySelectorAll('.slot').forEach(s => s.classList.remove('over'));
        const t = targetAt(e.clientX, e.clientY); if (t && t.classList.contains('slot')) t.classList.add('over');
      }
    });
    const end = e => {
      if (!drag || drag.chip !== chip) return;
      const d = drag; drag = null;
      root.querySelectorAll('.slot').forEach(s => s.classList.remove('over'));
      if (d.ghost) d.ghost.remove(); chip.classList.remove('drag');
      if (e.type === 'pointercancel') return;
      if (d.moved) { place(chip, targetAt(e.clientX, e.clientY)); }
      else { if (sel === chip) { chip.classList.remove('sel'); sel = null; } else { if (sel) sel.classList.remove('sel'); sel = chip; chip.classList.add('sel'); } }
    };
    chip.addEventListener('pointerup', end); chip.addEventListener('pointercancel', end);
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
    chips, lock() { locked = true; root.classList.add('is-locked'); },
    slotIds() { const o = {}; root.querySelectorAll('.slot').forEach(s => { o[s.dataset.slot] = Array.from(s.querySelectorAll(':scope > .chip')).map(c => c.dataset.id); }); return o; },
    mark(map) { root.querySelectorAll('.slot').forEach(s => { s.classList.toggle('bad', map && map[s.dataset.slot] === false); }); },
    fill(map) { Object.keys(map).forEach(sid => { const s = root.querySelector('.slot[data-slot="' + sid + '"]'); (map[sid] || []).forEach(cid => { const c = root.querySelector('.chip[data-id="' + cid + '"]'); if (s && c) place(c, s); }); }); }
  };
};
