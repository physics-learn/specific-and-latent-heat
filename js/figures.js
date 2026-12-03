// All diagrams are drawn here as inline SVG, so nothing is copied from textbooks or screenshots.
window.FIG = (() => {
  const C = { hot: 'var(--hot)', cold: 'var(--cold)', ink: 'var(--ink)', mute: 'var(--ink3)', rule: 'var(--rule)' };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="IBM Plex Mono,monospace" font-size="${o.s || 11}" fill="${o.c || C.ink}" text-anchor="${o.a || 'start'}" ${o.w ? 'font-weight="' + o.w + '"' : ''} ${o.r ? `transform="rotate(${o.r} ${x} ${y})"` : ''}>${s}</text>`;
  const arrow = (x1, y1, x2, y2, col, w = 2.2) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8;
    const p1 = [x2 - h * Math.cos(a - .45), y2 - h * Math.sin(a - .45)], p2 = [x2 - h * Math.cos(a + .45), y2 - h * Math.sin(a + .45)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2 - 4 * Math.cos(a)}" y2="${y2 - 4 * Math.sin(a)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><polygon points="${x2},${y2} ${p1} ${p2}" fill="${col}"/>`;
  };
  // curve geometry shared by several figures (viewBox 400 x 250)
  const P = [[58, 190], [112, 140], [164, 140], [236, 78], [334, 78], [372, 40]];
  const axes = (xl = 'Heat added') => `
    <line x1="48" y1="214" x2="48" y2="18" stroke="${C.ink}" stroke-width="1.6"/><line x1="48" y1="214" x2="392" y2="214" stroke="${C.ink}" stroke-width="1.6"/>
    ${T(52, 14, 'T (°C)', { s: 11, c: 'var(--ink2)' })}${T(392, 232, xl, { a: 'end', s: 11, c: 'var(--ink2)' })}
    <line x1="44" y1="140" x2="392" y2="140" stroke="${C.rule}" stroke-dasharray="3 4"/><line x1="44" y1="78" x2="392" y2="78" stroke="${C.rule}" stroke-dasharray="3 4"/>
    ${T(40, 144, '0', { a: 'end' })}${T(40, 82, '100', { a: 'end' })}`;
  const pieces = (cls) => P.slice(0, -1).map((p, i) => {
    const q = P[i + 1], flat = p[1] === q[1];
    return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${flat ? C.cold : C.hot}" stroke-width="4" stroke-linecap="round" ${cls ? `class="${cls}" data-stage="${'ABCDE'[i]}"` : ''}/>`;
  }).join('');
  const letters = () => P.slice(0, -1).map((p, i) => {
    const q = P[i + 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, flat = p[1] === q[1];
    const ox = flat ? 0 : -16, oy = flat ? -14 : -4;
    return `<g class="lt" data-stage="${'ABCDE'[i]}"><circle cx="${mx + ox}" cy="${my + oy}" r="10" fill="var(--ink)"/>${T(mx + ox, my + oy + 4, 'ABCDE'[i], { a: 'middle', c: 'var(--paper)', w: 600 })}</g>`;
  }).join('');
  const svg = (inner, h = 250, extra = '') => `<svg viewBox="0 0 400 ${h}" role="img" ${extra}>${inner}</svg>`;

  function curveQual() { return svg(axes() + pieces() + T(112, 160, 'ice warms', { c: 'var(--ink2)', s: 10 }) + T(138, 132, 'flat at 0 °C', { a: 'middle', c: 'var(--cold)', s: 10, w: 600 }) + T(285, 70, 'flat at 100 °C', { a: 'middle', c: 'var(--cold)', s: 10, w: 600 })); }
  function curve5() { return svg(axes() + pieces() + letters()); }
  function roadmap() { return svg(axes() + pieces('pc') + letters()); }
  function stair() {
    const pts = [[60, 190], [96, 160], [136, 160], [172, 126], [192, 126], [214, 96], [262, 96], [292, 60]];
    return svg(`<line x1="48" y1="214" x2="48" y2="18" stroke="${C.ink}" stroke-width="1.6"/><line x1="48" y1="214" x2="392" y2="214" stroke="${C.ink}" stroke-width="1.6"/>${T(52, 14, 'T', { c: 'var(--ink2)' })}${T(392, 232, 'heat added', { a: 'end', c: 'var(--ink2)' })}
      <polyline points="60,190 108,150 148,150 214,92 300,92 346,52" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>
      <line x1="60" y1="190" x2="108" y2="150" stroke="${C.hot}" stroke-width="4" stroke-linecap="round"/><line x1="108" y1="150" x2="148" y2="150" stroke="${C.cold}" stroke-width="4" stroke-linecap="round"/>
      <line x1="148" y1="150" x2="214" y2="92" stroke="${C.hot}" stroke-width="4" stroke-linecap="round"/><line x1="214" y1="92" x2="300" y2="92" stroke="${C.cold}" stroke-width="4" stroke-linecap="round"/>
      <line x1="300" y1="92" x2="346" y2="52" stroke="${C.hot}" stroke-width="4" stroke-linecap="round"/>
      ${T(72, 160, 'Q₁', { c: 'var(--hot)', w: 600, s: 13 })}${T(128, 168, 'Q₂', { c: 'var(--cold)', w: 600, s: 13 })}${T(166, 108, 'Q₃', { c: 'var(--hot)', w: 600, s: 13 })}${T(250, 110, 'Q₄', { c: 'var(--cold)', w: 600, s: 13 })}${T(330, 76, 'Q₅', { c: 'var(--hot)', w: 600, s: 13 })}
      ${T(224, 244, 'Q total = Q₁ + Q₂ + Q₃ + Q₄ + Q₅', { a: 'middle', s: 12, w: 500 })}`, 252);
  }
  function reverse() {
    return svg(`<line x1="48" y1="214" x2="48" y2="18" stroke="${C.ink}" stroke-width="1.6"/><line x1="48" y1="214" x2="392" y2="214" stroke="${C.ink}" stroke-width="1.6"/>${T(52, 14, 'T', { c: 'var(--ink2)' })}${T(392, 232, 'heat removed', { a: 'end', c: 'var(--ink2)' })}
      <line x1="44" y1="120" x2="392" y2="120" stroke="${C.rule}" stroke-dasharray="3 4"/>${T(40, 124, '0', { a: 'end' })}
      <line x1="62" y1="50" x2="140" y2="120" stroke="${C.hot}" stroke-width="4" stroke-linecap="round"/><line x1="140" y1="120" x2="228" y2="120" stroke="${C.cold}" stroke-width="4" stroke-linecap="round"/><line x1="228" y1="120" x2="330" y2="160" stroke="${C.hot}" stroke-width="4" stroke-linecap="round"/>
      ${T(86, 76, 'Q₁', { c: 'var(--hot)', w: 600, s: 13 })}${T(184, 110, 'Q₂', { c: 'var(--cold)', w: 600, s: 13 })}${T(290, 160, 'Q₃', { c: 'var(--hot)', w: 600, s: 13 })}
      ${T(120, 38, 'cool', { c: 'var(--ink2)' })}${T(184, 138, 'freeze', { a: 'middle', c: 'var(--ink2)' })}${T(300, 140, 'cool ice', { c: 'var(--ink2)' })}`);
  }
  function phases() {
    const box = (x, t, c) => `<rect x="${x}" y="100" width="92" height="46" rx="4" fill="${c}"/>${T(x + 46, 129, t, { a: 'middle', c: '#fff', s: 15, w: 600 })}`;
    return svg(`
      ${box(20, 'Solid', 'var(--ink)')}${box(154, 'Liquid', 'var(--ink)')}${box(288, 'Gas', 'var(--ink)')}
      ${arrow(114, 114, 152, 114, C.hot)}${arrow(152, 134, 114, 134, C.cold)}${arrow(248, 114, 286, 114, C.hot)}${arrow(286, 134, 248, 134, C.cold)}
      ${T(133, 106, 'melting', { a: 'middle', c: 'var(--hot)', s: 9.5 })}${T(133, 148, 'freezing', { a: 'middle', c: 'var(--cold)', s: 9.5 })}
      ${T(267, 106, 'vaporization', { a: 'middle', c: 'var(--hot)', s: 9.5 })}${T(267, 148, 'condensation', { a: 'middle', c: 'var(--cold)', s: 9.5 })}
      <path d="M66 98 V54 H334 V96" fill="none" stroke="${C.hot}" stroke-width="2.2"/><polygon points="334,100 328,90 340,90" fill="${C.hot}"/>${T(200, 46, 'sublimation', { a: 'middle', c: 'var(--hot)', s: 11, w: 600 })}
      <path d="M334 150 V196 H66 V152" fill="none" stroke="${C.cold}" stroke-width="2.2"/><polygon points="66,148 60,158 72,158" fill="${C.cold}"/>${T(200, 214, 'deposition', { a: 'middle', c: 'var(--cold)', s: 11, w: 600 })}
      ${T(200, 238, 'red: absorbs heat     blue: releases heat', { a: 'middle', c: 'var(--ink2)', s: 10 })}`, 248);
  }
  function particles() {
    const rnd = (() => { let s = 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
    const packed = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) packed.push([40 + c * 22 + (r % 2) * 5, 70 + r * 22]);
    const spread = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) spread.push([250 + c * 34 + rnd() * 10, 66 + r * 36 + rnd() * 10]);
    const dots = (a, col) => a.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${col}"/>`).join('');
    const arr = a => a.filter((_, i) => i % 3 === 0).map(p => arrow(p[0], p[1] + 14, p[0] + 15, p[1] + 14, C.hot, 1.8)).join('');
    const arrS = a => a.filter((_, i) => i % 3 === 0).map(p => arrow(p[0], p[1] + 14, p[0] + 6, p[1] + 14, C.cold, 1.8)).join('');
    const th = (x, h, col) => `<rect x="${x}" y="40" width="10" height="110" rx="5" fill="none" stroke="${C.ink}" stroke-width="1.5"/><rect x="${x + 2}" y="${150 - h}" width="6" height="${h}" fill="${col}"/>`;
    return svg(`
      ${T(100, 22, 'Warming', { a: 'middle', s: 13, w: 600 })}${T(320, 22, 'Phase change', { a: 'middle', s: 13, w: 600 })}
      ${dots(packed, 'var(--hot)')}${arr(packed)}${th(160, 70, 'var(--hot)')}${T(165, 168, 'rises', { a: 'middle', s: 10, c: 'var(--ink2)' })}
      ${dots(spread, 'var(--cold)')}${arrS(spread)}${th(392 - 14, 70, 'var(--cold)')}${T(383, 168, 'fixed', { a: 'middle', s: 10, c: 'var(--ink2)' })}
      ${T(100, 200, 'particles speed up', { a: 'middle', s: 11 })}${T(320, 200, 'particles pull apart', { a: 'middle', s: 11 })}
      ${T(200, 232, 'heat loosens bonds, not speed', { a: 'middle', s: 10, c: 'var(--ink2)' })}`, 244);
  }
  function beaker() {
    return svg(`
      <path d="M110 40 V178 Q110 196 128 196 H252 Q270 196 270 178 V40" fill="none" stroke="${C.ink}" stroke-width="2.4"/>
      <path d="M112 100 H268 V178 Q268 194 252 194 H128 Q112 194 112 178 Z" fill="rgba(43,106,138,.16)"/>
      ${[[140, 96], [176, 104], [214, 94], [160, 130], [206, 134]].map((p, i) => `<rect x="${p[0]}" y="${p[1]}" width="28" height="28" rx="4" fill="#fff" stroke="${C.cold}" stroke-width="1.6" transform="rotate(${i * 11} ${p[0] + 14} ${p[1] + 14})"/>`).join('')}
      <rect x="296" y="48" width="14" height="130" rx="7" fill="none" stroke="${C.ink}" stroke-width="1.6"/><rect x="300" y="96" width="6" height="82" fill="${C.cold}"/><circle cx="303" cy="184" r="10" fill="${C.cold}"/>
      ${T(332, 100, '0 °C', { w: 600, s: 14 })}${T(332, 118, 'does not move', { s: 10, c: 'var(--ink2)' })}
      ${[130, 190, 250].map(x => arrow(x, 236, x, 204, C.hot, 3)).join('')}${T(190, 252, 'heat keeps flowing in', { a: 'middle', c: 'var(--hot)', s: 12, w: 600 })}`, 262);
  }
  function path(o) {
    const down = o.down, y0 = down ? 56 : 186, y1 = down ? 186 : 56;
    return svg(`${axes(down ? 'Heat removed' : 'Heat added')}
      <line x1="76" y1="${y0}" x2="360" y2="${y1}" stroke="var(--ink3)" stroke-dasharray="2 6" stroke-width="2"/>
      <circle cx="76" cy="${y0}" r="7" fill="var(--ink)"/><circle cx="360" cy="${y1}" r="7" fill="var(--ink)"/>
      ${T(86, y0 + (down ? -12 : 20), 'start ' + o.ti, { s: 11, w: 600 })}${T(350, y1 + (down ? 22 : -12), 'end ' + o.tf, { a: 'end', s: 11, w: 600 })}
      ${T(224, 244, 'sketch the stages yourself', { a: 'middle', s: 10, c: 'var(--ink2)' })}`);
  }
  // Heating and cooling curves of Guided Examples 3 and 4 (as on the class slides, not to scale). Larger lettering for phones.
  const sb = t => `<tspan font-size="9" dy="3">${t}</tspan><tspan dy="-3">&#8203;</tspan>`;
  const seg = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${y1 === y2 ? C.cold : C.hot}" stroke-width="4" stroke-linecap="round"/>`;
  const tag = (x, y, eq, what, col) => T(x, y, eq, { a: 'middle', c: col, s: 12.5, w: 600 }) + T(x, y + 14, what, { a: 'middle', c: 'var(--ink2)', s: 11.5 });
  const lead = (x1, y1, x2, y2, col) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="1"/>`;
  const frame = (h, xl, ticks) => `<line x1="78" y1="${h - 24}" x2="78" y2="20" stroke="${C.ink}" stroke-width="1.6"/><line x1="78" y1="${h - 24}" x2="362" y2="${h - 24}" stroke="${C.ink}" stroke-width="1.6"/>
    ${T(84, 18, 'T (°C)', { c: 'var(--ink2)', s: 12 })}${T(362, h - 6, xl, { a: 'end', c: 'var(--ink2)', s: 11 })}
    ${ticks.map(([y, label, x2]) => `<line x1="78" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.rule}" stroke-dasharray="3 4"/>${T(73, y + 4, label, { a: 'end', s: 11.5 })}`).join('')}`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--ink)"/>`;
  function ge3curve() {
    const hot = 'var(--hot)', cold = 'var(--cold)';
    return `<svg viewBox="0 0 368 290" role="img" aria-label="Heating curve from ice at −10.0 °C to steam at 110 °C">${frame(290, 'Heat added (not to scale)', [[56, 'T' + sb('f') + ' = 110', 342], [76, '100', 222], [216, '0', 118], [236, 'T' + sb('i') + ' = −10.0', 88]])}
      ${seg(88, 236, 118, 216)}${seg(118, 216, 158, 216)}${seg(158, 216, 222, 76)}${seg(222, 76, 298, 76)}${seg(298, 76, 342, 56)}${dot(88, 236)}${dot(342, 56)}
      ${lead(106, 227, 142, 238, hot)}${tag(193, 241, 'Q' + sb('1') + ' = mc' + sb('ice') + 'ΔT', 'ice warms', hot)}
      ${lead(134, 191, 134, 212, cold)}${tag(131, 171, 'Q' + sb('2') + ' = mL' + sb('f'), 'ice melts', cold)}
      ${lead(188, 154, 202, 154, hot)}${tag(251, 153, 'Q' + sb('3') + ' = mc' + sb('w') + 'ΔT', 'water warms', hot)}
      ${tag(260, 94, 'Q' + sb('4') + ' = mL' + sb('v'), 'water boils', cold)}
      ${lead(322, 68, 322, 108, hot)}${tag(320, 121, 'Q' + sb('5') + ' = mc' + sb('s') + 'ΔT', 'steam warms', hot)}</svg>`;
  }
  function ge4curve() {
    const hot = 'var(--hot)', cold = 'var(--cold)';
    return `<svg viewBox="0 0 368 262" role="img" aria-label="Cooling curve from water at 20.0 °C to ice at −8.00 °C">${frame(262, 'Heat removed (not to scale)', [[80, 'T' + sb('i') + ' = 20.0', 88], [164, '0', 170], [198, 'T' + sb('f') + ' = −8.00', 344]])}
      ${seg(88, 80, 170, 164)}${seg(170, 164, 262, 164)}${seg(262, 164, 344, 198)}${dot(88, 80)}${dot(344, 198)}
      ${lead(148, 83, 148, 140, hot)}${tag(172, 62, 'Q' + sb('1') + ' = mc' + sb('w') + 'ΔT', 'water cools', hot)}
      ${tag(216, 136, 'Q' + sb('2') + ' = −mL' + sb('f'), 'water freezes', cold)}
      ${lead(318, 143, 318, 185, hot)}${tag(314, 122, 'Q' + sb('3') + ' = mc' + sb('ice') + 'ΔT', 'ice cools', hot)}</svg>`;
  }
  const stageInfo = {
    A: ['A · Ice warms', 'Temperature changes (slanted): Q = m c ΔT with the c of ice, 2090 J/(kg·°C).'],
    B: ['B · Ice melts at 0 °C', 'Temperature fixed (flat): Q = m L<sub>f</sub> with L<sub>f</sub> = 3.33 × 10⁵ J/kg.'],
    C: ['C · Water warms', 'Temperature changes (slanted): Q = m c ΔT with the c of liquid water, 4186 J/(kg·°C).'],
    D: ['D · Water boils at 100 °C', 'Temperature fixed (flat): Q = m L<sub>v</sub> with L<sub>v</sub> = 2.26 × 10⁶ J/kg.'],
    E: ['E · Steam warms', 'Temperature changes (slanted): Q = m c ΔT with the c of steam, 2010 J/(kg·°C).']
  };
  const caps = { curveQual: 'Temperature against heat added, qualitative', phases: 'Phase changes: red absorbs, blue releases', particles: 'Particles during warming and during a phase change', beaker: 'Ice melting while the thermometer stays at 0 °C', roadmap: 'Heating curve of water (not to scale)', stair: 'The staircase: one step per stage', reverse: 'Cooling and freezing: a staircase going down', curve5: 'Heating curve of water (not to scale)' };
  return { ge3curve, ge4curve, curveQual, curve5, roadmap, stair, reverse, phases, particles, beaker, path, stageInfo, caps,
    render(key, o) { const f = this[key]; return f ? f(o) : ''; } };
})();
