// Question renderers: one function per type. Every renderer returns { get(), has(), lock() }.
window.Widgets = (() => {
  const BYID = {}; (window.BANK || []).forEach(q => { BYID[q.id] = q; });
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tx = s => esc(s).replace(/([A-Za-z])_([A-Za-z]+)/g, '$1<sub>$2</sub>');
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h; };
  const rng = seed => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  const shuffle = (arr, seed) => { const a = arr.slice(), r = rng(hash(seed)); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const AR = [['a', 'Both are true, and the reason explains the assertion.'], ['b', 'Both are true, but the reason does not explain the assertion.'], ['c', 'The assertion is true, but the reason is false.'], ['d', 'The assertion is false, but the reason is true.'], ['e', 'Both are false.']];
  const chipHTML = c => `<div class="chip" data-id="${c.id}">${tx(c.t)}</div>`;

  function promptEl(item, o) {
    const p = document.createElement('div'); p.className = o.stage ? 'prompt' : 'q';
    if (item.type === 'blank') {
      const parts = item.prompt.split(/\{(\d+)\}/);
      const bl = Object.fromEntries((item.blanks || []).map(b => [b.id, b.choices || []]));
      const sd = (o.seed || '') + ':' + item.id;
      p.innerHTML = parts.map((s, i) => i % 2 ? `<select class="blank-in" data-b="${s}" aria-label="blank ${s}"><option value="">choose</option>${shuffle(bl[s], sd + ':' + s).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select>` : tx(s)).join('');
    } else if (item.type === 'ar') p.textContent = 'Assertion and reason: choose the best answer.';
    else p.innerHTML = tx(item.prompt);
    return p;
  }

  function render(item, host, o) {
    o = o || {}; host.innerHTML = '';
    const seed = (o.seed || '') + ':' + item.id;
    const wrap = document.createElement('div'); wrap.className = 'wid';
    host.appendChild(wrap);
    wrap.appendChild(promptEl(item, o));
    const body = document.createElement('div'); wrap.appendChild(body);
    const chg = () => o.onChange && o.onChange();
    let api;
    switch (item.type) {
      case 'mcq': case 'multi': {
        const multi = item.type === 'multi'; const sel = new Set();
        if (multi) { const n = document.createElement('div'); n.className = 'note'; n.style.margin = '-6px 0 10px'; n.textContent = 'Select all that apply.'; body.appendChild(n); }
        const box = document.createElement('div'); box.className = 'opts k'; body.appendChild(box);
        shuffle(item.options, seed).forEach((op, i) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'o c' + (i % 5) + (multi ? ' multi' : ''); b.dataset.id = op.id;
          b.innerHTML = `<b>${'ABCDEFGH'[i]}</b><span>${tx(op.t)}</span>`;
          b.onclick = () => { if (b.disabled) return; if (multi) { sel.has(op.id) ? sel.delete(op.id) : sel.add(op.id); b.classList.toggle('sel', sel.has(op.id)); } else { sel.clear(); sel.add(op.id); box.querySelectorAll('.o').forEach(x => x.classList.toggle('sel', x === b)); } chg(); };
          box.appendChild(b);
        });
        api = { get: () => multi ? Array.from(sel) : (Array.from(sel)[0] || null), has: () => sel.size > 0, lock: () => box.querySelectorAll('.o').forEach(x => { x.disabled = true; }) };
        break;
      }
      case 'ar': {
        let cur = null;
        body.innerHTML = `<div class="arbox"><b>Assertion</b>${tx(item.assertion)}</div><div class="arbox"><b>Reason</b>${tx(item.reason)}</div>`;
        const box = document.createElement('div'); box.className = 'opts'; body.appendChild(box);
        AR.forEach(([id, t], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'o c' + i; b.dataset.id = id; b.innerHTML = `<b>${id.toUpperCase()}</b><span>${t}</span>`;
          b.onclick = () => { if (b.disabled) return; cur = id; box.querySelectorAll('.o').forEach(x => x.classList.toggle('sel', x === b)); chg(); }; box.appendChild(b); });
        api = { get: () => cur, has: () => !!cur, lock: () => box.querySelectorAll('.o').forEach(x => { x.disabled = true; }) };
        break;
      }
      case 'blank': {
        const inputs = Array.from(wrap.querySelectorAll('.blank-in'));
        inputs.forEach(i => { i.addEventListener('change', chg); });
        api = { get: () => Object.fromEntries(inputs.map(i => [i.dataset.b, i.value.trim()])), has: () => inputs.some(i => i.value.trim()), lock: () => inputs.forEach(i => { i.disabled = true; }) };
        break;
      }
      case 'match': {
        const rights = shuffle(item.right, seed);
        body.innerHTML = `<div class="dnd"><div class="slotrow">${item.left.map(l => `<div class="pair"><div class="lt">${tx(l.t)}</div><div class="slot" data-slot="${l.id}" data-cap="1"><span class="ph">drop here</span></div></div>`).join('')}</div><div class="tray">${rights.map(chipHTML).join('')}</div></div>`;
        const d = DnD(body.querySelector('.dnd'), { onChange: chg });
        api = { get: () => { const s = d.slotIds(), r = {}; Object.keys(s).forEach(k => { if (s[k][0]) r[k] = s[k][0]; }); return r; }, has: () => Object.keys(api.get()).length > 0, lock: () => d.lock() };
        break;
      }
      case 'bucket': {
        const items = shuffle(item.items, seed); const three = item.buckets.length > 2;
        body.innerHTML = `<div class="dnd"><div class="tray">${items.map(chipHTML).join('')}</div><div class="buckets${three ? ' three' : ''}">${item.buckets.map(b => `<div class="bucket"><h4>${tx(b.t)}</h4><div class="slot" data-slot="${b.id}"><span class="ph">drop here</span></div></div>`).join('')}</div></div>`;
        const d = DnD(body.querySelector('.dnd'), { onChange: chg });
        api = { get: () => { const s = d.slotIds(), r = {}; Object.keys(s).forEach(b => s[b].forEach(i => { r[i] = b; })); return r; }, has: () => Object.keys(api.get()).length > 0, lock: () => d.lock() };
        break;
      }
      case 'order': {
        const items = shuffle(item.items, seed);
        body.innerHTML = `<div class="dnd"><div class="tray">${items.map(chipHTML).join('')}</div><div class="ord">${item.items.map((_, i) => `<div class="slot" data-slot="p${i + 1}" data-cap="1"><span class="num">${i + 1}</span><span class="ph">drop step ${i + 1}</span></div>`).join('')}</div></div>`;
        const d = DnD(body.querySelector('.dnd'), { onChange: chg });
        api = { get: () => { const s = d.slotIds(); return item.items.map((_, i) => (s['p' + (i + 1)] || [])[0] || ''); }, has: () => api.get().some(Boolean), lock: () => d.lock() };
        break;
      }
      case 'zones': {
        const chips = shuffle(item.chips, seed);
        body.innerHTML = `<div class="dnd"><div class="fig" style="max-width:560px;margin:0 auto 12px">${FIG.render(item.figure)}</div><div class="tray">${chips.map(chipHTML).join('')}</div><div class="zrow">${item.zones.map((z, i) => `<div class="zcell"><div class="slot" data-slot="${z.id}" data-cap="1"><span class="zl">${'ABCDE'[i]}</span><span class="ph">piece ${'ABCDE'[i]}</span></div></div>`).join('')}</div></div>`;
        const d = DnD(body.querySelector('.dnd'), { onChange: chg });
        api = { get: () => { const s = d.slotIds(), r = {}; Object.keys(s).forEach(k => { if (s[k][0]) r[k] = s[k][0]; }); return r; }, has: () => Object.keys(api.get()).length > 0, lock: () => d.lock() };
        break;
      }
      default: body.textContent = 'Unsupported question.'; api = { get: () => null, has: () => false, lock() {} };
    }
    api.root = wrap; return api;
  }

  function describeKey(item, key) {
    const opt = id => { const o = (item.options || []).find(x => x.id === id); return o ? tx(o.t) : esc(id); };
    switch (item.type) {
      case 'mcq': return opt(key);
      case 'multi': return '<ul>' + key.map(k => '<li>' + opt(k) + '</li>').join('') + '</ul>';
      case 'ar': return key.toUpperCase() + '. ' + esc((AR.find(x => x[0] === key) || [])[1]);
      case 'match': return '<ul>' + item.left.map(l => '<li>' + tx(l.t) + ' &rarr; <b>' + tx((item.right.find(r => r.id === key[l.id]) || {}).t) + '</b></li>').join('') + '</ul>';
      case 'bucket': return item.buckets.map(b => '<div><b>' + tx(b.t) + ':</b> ' + item.items.filter(i => key[i.id] === b.id).map(i => tx(i.t)).join('; ') + '</div>').join('');
      case 'order': return '<ol>' + key.map(k => '<li>' + tx((item.items.find(i => i.id === k) || {}).t) + '</li>').join('') + '</ol>';
      case 'zones': return '<ul>' + item.zones.map((z, i) => '<li>' + 'ABCDE'[i] + ': <b>' + tx((item.chips.find(c => c.id === key[z.id]) || {}).t) + '</b></li>').join('') + '</ul>';
      case 'blank': return Object.keys(key).map(k => '<b>' + esc(key[k][0]) + '</b>').join(', ');
    }
    return '';
  }
  return { render, describeKey, BYID, esc, tx, shuffle, hash, rng };
})();

/* ---------- typesetting: superscripts, subscripts, fractions, spacing ---------- */
(() => {
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−', '⁺': '+' };
  const QUICK = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]|\bQ[1-9]\b|\bL[fv]\b|=\s*[A-Za-zΔ]+\/[A-Za-z]+\b|\d [A-Za-z°]|\d×|×\d/;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function typeset(text) {
    if (!QUICK.test(text)) return null;
    let h = esc(text);
    h = h.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, m => '<sup>' + Array.from(m).map(c => SUP[c]).join('') + '</sup>');
    h = h.replace(/\bQ([1-9])\b/g, 'Q<sub>$1</sub>').replace(/\bL([fv])\b/g, 'L<sub>$1</sub>');
    h = h.replace(/(=\s*)([A-Za-zΔ]+)\/([A-Za-z]+)\b/g, '$1<math class="frac"><mfrac><mi>$2</mi><mi>$3</mi></mfrac></math>');
    h = h.replace(/(\d) ?× ?(10<sup>)/g, '$1 × $2');                       // 3.33 × 10⁵ stays together
    h = h.replace(/(\d) (°C|J|kg|g|K|s|m)(?![A-Za-z])/g, '$1 $2');             // number and unit never split
    return h === esc(text) ? null : h;
  }
  const SKIP = 'OPTION,SELECT,TEXTAREA,INPUT,SCRIPT,STYLE,MATH,CODE';
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1 || SKIP.indexOf(root.tagName) >= 0 || root.namespaceURI === 'http://www.w3.org/2000/svg') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(fix);
  }
  function fix(n) {
    const p = n.parentNode; if (!p || p.nodeType !== 1) return;
    if (SKIP.indexOf(p.tagName) >= 0 || p.namespaceURI === 'http://www.w3.org/2000/svg' || p.closest('math,option,select,textarea')) return;
    const h = typeset(n.nodeValue); if (!h) return;
    const t = document.createElement('template'); t.innerHTML = h; p.replaceChild(t.content, n);
  }
  function start() {
    walk(document.body);
    new MutationObserver(ms => ms.forEach(m => { m.addedNodes.forEach(walk); if (m.type === 'characterData') fix(m.target); }))
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.Typeset = { typeset };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
