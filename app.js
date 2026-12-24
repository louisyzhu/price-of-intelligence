(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#14233B', GREY = '#56637A', LINE = '#D5DBE3', NAVY = '#2B4C7E', AMBER = '#E8912D', AMBERT = '#A8560A';
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 16}" fill="${o.fill || GREY}" text-anchor="${o.at || 'start'}" font-weight="${o.w || 420}">${s}</text>`;
const L = (x1, y1, x2, y2, c = LINE, w = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const signed = v => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + Math.abs(v) + '%';
const money = v => '$' + (v % 1 ? v.toFixed(2) : v);

/* ---------- Figure 2: one entry, two readings ---------- */
const M1 = { n: 3, p: 6 }, M2 = { n: 6, p: 6 };
function toy() {
  const svg = $('#toy'), W = svg.clientWidth, small = W < 560, fs = small ? 15 : 17;
  const right = small ? 128 : 190, x0 = 44, x1 = W - right, mid = x0 + (x1 - x0) * (small ? .54 : .46), sq = small ? 22 : 30, g = 4;
  const base = 4 * (sq + g) + 14, r1 = base + 34, r2 = r1 + 30, top = r2 + 54, H0 = 180, u1 = M1.p / M1.n, u2 = M2.p / M2.n, ix = 100 * u2 / u1;
  const max = Math.max(100, ix), y = v => top + H0 * (1 - v / Math.max(max, 100));
  const stack = (x, n) => Array.from({ length: n }, (_, i) => `<rect class="u" x="${x + (i % 3) * (sq + g)}" y="${base - sq - (i / 3 | 0) * (sq + g)}" width="${sq}" height="${sq}" rx="2" fill="${AMBER}"/>`).join('');
  let s = stack(x0, M1.n) + stack(mid, M2.n) + L(x0, base + 5, x1, base + 5, INK, 1.5);
  s += T(x0, r1, money(M1.p), { size: fs + 5, fill: NAVY, w: 680 }) + T(mid, r1, money(M2.p), { size: fs + 5, fill: NAVY, w: 680 }) + T(x1 + 14, r1, 'posted price', { size: fs, fill: NAVY });
  s += T(x0, r2, money(+u1.toFixed(2)), { size: fs + 5, fill: AMBERT, w: 680 }) + T(mid, r2, money(+u2.toFixed(2)), { size: fs + 5, fill: AMBERT, w: 680 }) + T(x1 + 14, r2, 'price per unit', { size: fs, fill: AMBERT });
  const ticks = max > 100 ? [0, 100, Math.round(max)] : [0, 50, 100];
  for (const v of ticks) s += L(x0, y(v), x1, y(v), v ? LINE : INK, v ? 1 : 1.5) + T(x0 - 8, y(v) + 5, v, { size: fs - 1, at: 'end' });
  s += `<path d="M${x0} ${y(100) + 2.5}H${mid}V${y(ix) + 2.5}H${x1}" fill="none" stroke="${AMBER}" stroke-width="5"/><path d="M${x0} ${y(100) - 2.5}H${x1}" stroke="${NAVY}" stroke-width="5"/>`;
  const near = Math.abs(y(ix) - y(100)) < 46, below = y(ix) >= y(100);
  const ya = near ? y(100) + (below ? 50 : -44) : y(ix);
  s += T(x1 + 14, y(100) - 2, 'follows each', { size: fs, fill: NAVY, w: 640 }) + T(x1 + 14, y(100) + 18, 'posted price', { size: fs, fill: NAVY, w: 640 });
  s += T(x1 + 14, ya, 'price per unit,', { size: fs, fill: AMBERT, w: 640 }) + T(x1 + 14, ya + 20, 'newest model', { size: fs, fill: AMBERT, w: 640 });
  const yb = top + H0 + 24; s += T(x0, yb, 'Model 1', { size: fs - 1 }) + T(mid, yb, small ? 'Model 2' : 'Model 2 enters', { size: fs - 1 });
  svg.setAttribute('viewBox', `0 0 ${W} ${yb + 10}`); svg.innerHTML = s;
  const ch = Math.round(ix - 100);
  $('#n').textContent = M2.n; $('#p').textContent = '$' + M2.p;
  $('#toyline').textContent = `The index that follows each posted price records no change, because Model 1 still costs $6 and Model 2 has no earlier price. ${ch ? `One unit from the newest model goes from ${money(u1)} to ${money(+u2.toFixed(2))}, a change of ${signed(ch)}` : `One unit from the newest model still costs ${money(u1)}`}.`;
  svg.setAttribute('aria-label', `Model 1 has 3 units for $6. Model 2 has ${M2.n} units for $${M2.p}. Price per unit goes from ${money(u1)} to ${money(+u2.toFixed(2))}.`);
  $$('.step button').forEach(b => { const v = M2[b.dataset.what] + +b.dataset.by; b.disabled = v < 1 || v > 12; });
}
$$('.step button').forEach(b => b.addEventListener('click', () => { M2[b.dataset.what] = Math.max(1, Math.min(12, M2[b.dataset.what] + +b.dataset.by)); toy(); }));

/* ---------- Figure 3: the measured indices ---------- */
const { months, same, tags } = window.INDEX, LAST = 18;
const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = m => { const [y, k] = months[m].split('-'); return `${NAMES[+k - 1]} ${y}`; };
const ENTER = { 1: 'DeepSeek-R1 and o3-mini', 4: 'GPT-4.1 nano and mini', 8: 'GPT-5 nano and mini' };
const LOW = 100 * Math.exp(-.11 * 1.5), HIGH = 100 * Math.exp(-.89 * 1.5); // interval of the annual rate, Table 1, over eighteen months
const slider = $('#month'); let G;
function frame() {
  const svg = $('#chart'), W = svg.clientWidth, small = W < 560, fs = small ? 14.5 : 16, x0 = 40, x1 = W - (small ? 92 : 178), top = 20, H0 = small ? 280 : 360;
  const x = m => x0 + (x1 - x0) * m / LAST, y = v => top + H0 * (1 - v / 100);
  let s = '';
  for (const v of [0, 25, 50, 75, 100]) s += L(x0, y(v), x1, y(v), v ? LINE : INK, v ? 1 : 1.5) + T(x0 - 8, y(v) + 5, v, { size: fs - 1, at: 'end' });
  for (const [m, t] of small ? [[0, 'Jan 2025'], [12, 'Jan 2026']] : [[0, 'Jan 2025'], [6, 'Jul'], [12, 'Jan 2026'], [18, 'Jul']]) s += L(x(m), y(0), x(m), y(0) + 6, INK, 1.5) + T(x(m), y(0) + 25, t, { size: fs - 1, at: m ? 'middle' : 'start' });
  s += `<path class="lt" fill="none" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/><path class="ls" fill="none" stroke="${AMBER}" stroke-width="4" stroke-linejoin="round"/><line class="now" stroke="${INK}" stroke-width="1"/><circle class="from" cx="${x0}" cy="${y(100)}" r="4.5" fill="${AMBER}" stroke="${NAVY}" stroke-width="2.5"/>`;
  Object.entries(ENTER).forEach(([m, who], i) => { const yy = y(28) + 26 * i; s += `<g class="en" data-m="${m}">` + [[x(m), y(same[m])], [x0 + 24, yy - 5]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="10.5" fill="${AMBERT}"/>` + T(a, b + 5, i + 1, { size: 14, fill: '#fff', at: 'middle', w: 680 })).join('') + `<g paint-order="stroke" stroke="#fff" stroke-width="6">${T(x0 + 42, yy, small ? who : `${nice(m)}, ${who} enter`, { size: fs - 1, fill: INK })}</g>` + '</g>'; });
  const xw = x1 + 10; s += `<path class="ci" d="M${xw} ${y(LOW)}V${y(HIGH)}M${xw - 5} ${y(LOW)}h10M${xw - 5} ${y(HIGH)}h10" stroke="${AMBERT}" stroke-width="2" fill="none"/>`;
  s += '<g class="end"></g>';
  svg.setAttribute('viewBox', `0 0 ${W} ${y(0) + 34}`); svg.innerHTML = s; G = { x, y, x1, small, fs };
}
function show(m) {
  const svg = $('#chart'), { x, y, x1, small, fs } = G, path = a => 'M' + a.slice(0, m + 1).map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L');
  svg.querySelector('.lt').setAttribute('d', path(tags)); svg.querySelector('.ls').setAttribute('d', path(same));
  const now = svg.querySelector('.now'); Object.entries({ x1: x(m), x2: x(m), y1: y(tags[m]), y2: y(same[m]) }).forEach(([k, v]) => now.setAttribute(k, v)); now.style.display = m && m < LAST ? '' : 'none';
  svg.querySelector('.from').style.display = m ? 'none' : '';
  svg.querySelector('.ci').style.display = m === LAST ? '' : 'none';
  svg.querySelectorAll('.en').forEach(g => g.style.opacity = +g.dataset.m <= m ? 1 : .15);
  const a = tags[m], b = same[m], xl = x(m) + (m === LAST ? 24 : ENTER[m] ? 18 : 12); let ya = y(a), yb = y(b); if (yb - ya < 26) { ya -= (26 - yb + ya) / 2 - 6; yb = ya + 26; }
  svg.querySelector('.end').innerHTML = !m ? '' : T(xl, ya + 7, a.toFixed(0), { size: fs + 6, fill: NAVY, w: 680 }) + T(xl, yb + 7, b.toFixed(0), { size: fs + 6, fill: AMBERT, w: 680 }) +
    (m === LAST && !small ? T(xl + 36, ya + 1, 'follows each', { size: fs - 1, fill: NAVY }) + T(xl + 36, ya + 19, 'posted price', { size: fs - 1, fill: NAVY }) + T(xl + 36, yb + 1, 'holds capability', { size: fs - 1, fill: AMBERT }) + T(xl + 36, yb + 19, 'fixed', { size: fs - 1, fill: AMBERT }) : '');
  const line = m === 0 ? 'January 2025. Both indices start at 100.' : `${nice(m)}. ${ENTER[m] ? ENTER[m] + ' enter. ' : ''}At fixed capability the index stands at ${b.toFixed(0)}. Following each posted price it stands at ${a.toFixed(0)}.`;
  $('#monthline').innerHTML = line.replace(/[\w.]+-[\w.]+/g, '<span class="nb">$&</span>'); slider.value = m; slider.setAttribute('aria-valuetext', nice(m)); svg.setAttribute('aria-label', 'Two price indices, January 2025 to July 2026. ' + line);
}
slider.addEventListener('input', () => { clearInterval(playing); show(+slider.value); });
let playing = 0;

/* ---------- Figure 4: six estimates, Table 1 ---------- */
const EST = [['All ten anchor benchmarks', [['Plausible values, pre-specified', .51, .11, .89], ['Regression calibration', .75, .43, 1.07], ['Point estimate', .89, .59, 1.19]]],
             ['Six flagged anchors removed', [['Plausible values', .34, -.17, .79], ['Regression calibration', .35, -.001, .71], ['Point estimate', .38, .04, .72]]]];
function forest() {
  const svg = $('#forest'), W = svg.clientWidth, small = W < 560, fs = small ? 14.5 : 16, x0 = small ? 8 : 256, x1 = W - (small ? 8 : 204), pc = r => 100 * (Math.exp(-r) - 1);
  const x = v => x0 + (x1 - x0) * (v + 75) / 100, TICKS = [-75, -50, -25, 0, 25]; // from -75% to +25%
  const rules = (a, b) => TICKS.map(v => L(x(v), a, x(v), b, v ? LINE : INK, v ? 1 : 1.5)).join('') + `<line x1="${x(pc(.07))}" x2="${x(pc(.07))}" y1="${a}" y2="${b}" stroke="${NAVY}" stroke-width="3"/>`;
  const top = 8; let y = top, s = '', body = '';
  for (const [h, rows] of EST) {
    y += small ? 26 : 28; body += T(0, y, h, { size: fs, fill: INK, w: 660 }); y += small ? 6 : 8;
    for (const [name, r, lo, hi] of rows) {
      const lab = signed(Math.round(pc(r))), iv = `${signed(Math.round(pc(hi)))} to ${signed(Math.round(pc(lo)))}`;
      // on a narrow screen the words sit above each interval, and the reference lines keep to its strip
      if (small) { y += 23; body += T(0, y, name.replace(', pre-specified', ''), { size: fs }) + T(W, y, `${lab} (${iv})`, { size: fs - .5, at: 'end', fill: INK }); y += 21; s += rules(y - 12, y + 12); }
      else { y += 29; body += T(0, y + 5, name, { size: fs }) + T(x1 + 16, y + 5, `<tspan font-weight="680" fill="${INK}">${lab}</tspan> (${iv})`, { size: fs }); }
      const main = /pre-spec/.test(name); body += `<line x1="${x(pc(hi))}" x2="${x(pc(lo))}" y1="${y}" y2="${y}" stroke="${AMBERT}" stroke-width="2.5"/><circle cx="${x(pc(r))}" cy="${y}" r="${main ? 8 : 6}" fill="${main ? AMBERT : AMBER}"/>`;
      if (small) y += 12;
    }
    y += small ? 14 : 26;
  }
  y += small ? -14 : 12; if (!small) s += rules(top, y);
  for (const v of TICKS) s += T(x(v), y + 22, signed(v), { size: fs - 1, at: small && v === -75 ? 'start' : small && v === 25 ? 'end' : 'middle' });
  svg.setAttribute('viewBox', `0 0 ${W} ${y + 32}`); svg.innerHTML = s + body;
}

const all = () => { toy(); frame(); show(+slider.value); forest(); };
all(); document.fonts && document.fonts.ready.then(all);
if (!still && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); let m = 0; show(0); playing = setInterval(() => { if (m >= LAST) return clearInterval(playing); show(++m); }, 300); }, { threshold: .6 });
  io.observe($('#chart'));
}
let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; clearInterval(playing); all(); } });

$$('.copy').forEach(b => { const was = b.textContent; b.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#' + b.dataset.copy).textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#' + b.dataset.copy)); b.textContent = 'Selected, now press copy'; } setTimeout(() => b.textContent = was, 1800); }); });
$$('.play').forEach(b => {
  const v = $('#' + b.dataset.for), say = () => b.textContent = v.paused ? 'Play' : 'Pause'; let mine = false;
  b.addEventListener('click', () => { mine = !v.paused; v.paused ? v.play() : v.pause(); });
  v.addEventListener('play', say); v.addEventListener('pause', say);
  if (still) { v.removeAttribute('autoplay'); v.pause(); mine = true; say(); }
  else if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!mine) v.play().catch(() => {}); } else v.pause(); }, { threshold: .15 }).observe(v);
});
})();
