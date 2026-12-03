// Step-locked solution builder. The server grades every step; the next step stays locked until the current one is correct.
window.Builder = (() => {
  const { esc, tx, shuffle } = Widgets;
  async function mount(host, node, ctx) {
    host.innerHTML = '<div class="spin"></div>';
    const r = await API.call('bInit', { builderId: node.builder });
    if (!r.ok) { host.innerHTML = `<div class="card">${esc(r.msg || r.error || 'Could not load this problem.')}</div>`; return; }
    const spec = r.spec; let step = r.progress.step; const saved = r.progress.saved || {};
    const lvl = 4 - spec.level;
    host.innerHTML = `
      <div class="kicker"><b>${esc(node.title || spec.title)}</b><span>Guidance</span><span class="lvl">${[1, 2, 3].map(i => `<i class="${i <= lvl ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="probbox" style="margin-top:12px">${tx(spec.problem)}<span class="ref">${esc(spec.ref)}</span></div>
      <div class="fig" style="max-width:520px;margin:16px 0">${FIG.path(spec.figure)}</div>
      <div id="steps"></div>`;
    const stepsEl = host.querySelector('#steps');
    function fieldHTML(f, step, val) {
      if (f.kind === 'num') return `<div class="frow"><label for="f_${f.id}">${tx(f.label)}</label><div><input id="f_${f.id}" class="num-in" data-f="${f.id}" inputmode="decimal" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="type a number" value="${val != null ? esc(val) : ''}"><span class="u">${esc(f.unit || '')}</span></div></div>`;
      if (f.kind === 'select') return `<div class="frow"><label for="f_${f.id}">${tx(f.label)}${f.sub ? ' <span class="u">' + esc(f.sub) + '</span>' : ''}</label><select id="f_${f.id}" class="sel-in" data-f="${f.id}"><option value="">Choose…</option>${f.options.map(o => `<option value="${esc(o.id)}"${val === o.id ? ' selected' : ''}>${esc(o.t)}</option>`).join('')}</select></div>`;
      if (f.kind === 'order') {
        const chips = shuffle(f.chips.map(c => ({ id: c, t: c })), ctx.seed + spec.id + f.id);
        return `<div class="dnd" data-f="${f.id}"><div class="tray">${chips.map(c => `<div class="chip" data-id="${esc(c.id)}">${esc(c.t)}</div>`).join('')}</div><div class="ord">${Array.from({ length: f.slots }, (_, i) => `<div class="slot" data-slot="p${i + 1}" data-cap="1"><span class="num">${i + 1}</span><span class="ph">stage ${i + 1}</span></div>`).join('')}</div></div>`;
      }
      return '';
    }
    function renderStep(i) {
      const s = spec.steps[i]; const el = document.createElement('div'); el.id = 'st_' + i;
      const state = i < step ? 'done' : i === step ? 'cur' : 'locked';
      el.className = 'step ' + state;
      const head = `<h4><span>${esc(s.title)}</span><span>${state === 'done' ? 'correct' : state === 'cur' ? 'your turn' : 'locked'}</span></h4>`;
      if (state === 'locked') { el.innerHTML = head; return el; }
      const sv = saved[s.id] || {};
      el.innerHTML = head + `<div class="in"><p class="say">${tx(s.voice)}</p>${s.fields.map(f => fieldHTML(f, s, sv[f.id])).join('')}${state === 'cur' ? '<div class="hintslot"></div><div style="margin-top:12px"><button class="btn" data-check>Check this step</button></div>' : ''}</div>`;
      const dnds = {};
      el.querySelectorAll('.dnd[data-f]').forEach(d => { const dd = DnD(d, {}); dnds[d.dataset.f] = dd; if (state === 'done') { const arr = sv[d.dataset.f] || []; const m = {}; arr.forEach((c, k) => { m['p' + (k + 1)] = [c]; }); dd.fill(m); dd.lock(); } });
      if (state === 'done') { el.querySelectorAll('input,select').forEach(x => { x.disabled = true; x.classList.add('good'); }); return el; }
      el.querySelector('[data-check]').onclick = async (ev) => {
        const btn = ev.target; const answers = {};
        s.fields.forEach(f => {
          if (f.kind === 'order') { const sid = dnds[f.id].slotIds(); answers[f.id] = Array.from({ length: f.slots }, (_, k) => (sid['p' + (k + 1)] || [])[0] || ''); }
          else answers[f.id] = (el.querySelector('[data-f="' + f.id + '"]') || {}).value || '';
        });
        const empty = s.fields.some(f => f.kind === 'order' ? answers[f.id].some(x => !x) : !String(answers[f.id]).trim());
        if (empty) { ctx.toast('Fill in every box in this step first.', true); return; }
        btn.disabled = true; const out = await API.call('bCheck', { builderId: spec.id, stepId: s.id, answers }); btn.disabled = false;
        if (!out.ok) { ctx.toast(out.msg || 'Could not check that step.', true); return; }
        if (out.correct) {
          saved[s.id] = answers; step = out.step; ctx.toast('Correct.');
          stepsEl.replaceChild(renderStep(i), el);
          if (step < spec.steps.length) { const nx = renderStep(step); stepsEl.replaceChild(nx, document.getElementById('st_' + step)); nx.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
          else { ctx.onDone(); }
        } else {
          el.querySelectorAll('[data-f]').forEach(x => { const f = x.dataset.f; if (x.tagName === 'DIV') { x.querySelectorAll('.slot').forEach(sl => sl.classList.toggle('bad', out.fields[f] === false)); } else x.classList.toggle('bad', out.fields[f] === false); });
          el.querySelector('.hintslot').innerHTML = `<div class="hintbox"><b>Not yet.</b> ${tx(out.hint || 'Check the highlighted boxes and try again.')}</div>`;
        }
      };
      return el;
    }
    spec.steps.forEach((_, i) => stepsEl.appendChild(renderStep(i)));
    if (step >= spec.steps.length) ctx.onDone(true);
  }
  return { mount };
})();
