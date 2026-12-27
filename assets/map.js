// 첫 화면: 왼쪽 위 이름의 밑줄에서 글마다 선 한 가닥이 나온다. 자료는 layouts/_partials/map.html이 data/map.toml에서 만들어 준다
{
const $ = i => document.getElementById(i), svg = $('lines'), map = $('map'), main = document.querySelector('main'), NS = 'http://www.w3.org/2000/svg';
const data = JSON.parse($('map-data').textContent), POSTS = data.posts, calm = matchMedia('(prefers-reduced-motion:reduce)');
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// 글이 n편이던 때의 지도. 구조를 바꾸기 전 모습은 data/past에 남아 있고, 그 날짜 전의 글까지는 옛 구조로 그린다
function tree(n) {
  const day = POSTS[n - 1].date, map = data.maps.find(m => !m.until || day < m.until), out = [];
  const get = l => (l || []).map(s => POSTS.findIndex(p => p.slug === s)).filter(i => i >= 0 && i < n).map(i => POSTS[i]);
  for (const f of map.fields) {
    const branches = [], alone = get(f.posts);
    for (const b of f.branches || []) { const x = get(b.posts); x.length > 1 ? branches.push({id:b.id, name:b.name, learned:b.learned, posts:x}) : alone.push(...x); }
    const all = [...branches, ...alone.map(p => ({name:'', posts:[p]}))]; if (all.length) out.push({id:f.id, name:f.name, branches:all, n:all.reduce((s, b) => s + b.posts.length, 0)});
  }
  return out;
}
let max, n, focus = '', cur = {}, raf, timer; const paths = {}, els = {};
const el = (key, make) => els[key] || (els[key] = Object.assign(make(), {}), map.append(els[key]), els[key]);
function plan(n) { // 글 한 편이 선 한 가닥. 같은 분야와 갈래의 선은 나란히 붙어서 굵은 줄기가 된다
  const W = document.documentElement.clientWidth, small = W < 800, pad = Math.max(20, Math.min(56, W * .04)), t = tree(n), rows = [], labels = [];
  const g = n === 1 ? 0 : small ? Math.min(7, 62 / n) : Math.min(13, 150 / n), w = n === 1 ? (small ? 10 : 16) : g * .78;
  const H0 = Math.max(innerHeight - 150, 420), tx = pad + 2, trunk = g * (n - 1), logo = document.querySelector('.name').getBoundingClientRect(), base = main.getBoundingClientRect().top + scrollY;
  const x1 = small ? tx + trunk + 16 : Math.max(W * .13, tx + trunk + 40), xf = small ? x1 + 6 : W * .30, flat = small ? 0 : W * .13, xb = small ? xf + 26 : W * .41, xt = small ? xb + 14 : W * .62;
  let y, H;
  if (n === 1) return first(W, H0, small, tx, logo, base);
  const units = t.reduce((s, f) => s + f.n, 0), gaps = t.length - 1;
  const rh = small ? 52 : Math.max(29, Math.min(72, (H0 - 60 - gaps * 26) / units)), fg = small ? 26 : 26; y = small ? 26 : 34;
  for (const f of t) {
    labels.push(small ? {key:'f' + f.id, f:f.id, cls:'f', text:f.name, x:x1 + 2, y:y + 16} : f.label = {key:'f' + f.id, f:f.id, cls:'f', text:f.name, x:x1 + 8}); if (small) y += 40;
    const top = y, fr = [];
    for (const b of f.branches) {
      if (b.name) labels.push(b.label = {key:'b' + b.id, b:b.id, f:f.id, cls:'b', text:b.name, learned:b.learned, x:xt, y:y + 12}); if (small && b.name) y += 30;
      const r = []; for (const p of b.posts) { const row = {p, f, b, y:y + rh / 2}; labels.push(row.label = {key:'t' + p.i, p, f:f.id, b:b.id, x:xt, y:row.y, small, isNew:p.i === n - 1, w:W - xt - 14}); r.push(row); fr.push(row); rows.push(row); y += rh; }
      const mid = (r[0].y + r.at(-1).y) / 2; r.forEach((row, k) => row.by = mid + (k - (r.length - 1) / 2) * g);
      if (!small && b.name) Object.assign(b.label, {x:W * .425, y:mid - (r.length - 1) / 2 * g - w / 2 - 13});
    }
    const mid = (fr[0].y + fr.at(-1).y) / 2; fr.forEach((row, k) => row.fy = mid + (k - (fr.length - 1) / 2) * g);
    if (!small) f.label.y = mid - (fr.length - 1) / 2 * g - w / 2 - 20;
    y += fg;
  }
  H = y + 10; const pts = {}, N = rows.length;
  rows.forEach((r, k) => { const vx = tx + (N - 1 - k) * g, spread = Math.min(9, trunk) / Math.max(1, N - 1);
    pts[r.p.i] = [logo.left - 4, logo.bottom - base - 10 + k * spread, vx, r.fy, r.by, r.y, small ? xf : xf, xb, xt - 10, flat];
  });
  return {W, H, w, small, pts, labels, rh};
}
const d = ([lx, ly, vx, fy, by, y, xf, xb, xe, flat = 0]) => { // 로고 밑줄에서 나와 아래로 내려가고, 분야와 갈래에서 갈라진다
  const r = Math.min(26, Math.abs(fy - ly) / 2) , c = (xb - xf) * .55, c0 = (xe - xb - flat) * .55;
  const k = xf - vx > 60 ? (xf + 0) : xf; return `M${lx} ${ly}Q${vx} ${ly} ${vx} ${ly + 30}L${vx} ${fy - r}Q${vx} ${fy} ${vx + r} ${fy}L${Math.max(k, vx + r)} ${fy}C${k + c} ${fy} ${xb - c} ${by} ${xb} ${by}L${xb + flat} ${by}C${xb + flat + c0} ${by} ${xe - c0} ${y} ${xe} ${y}`; };
function render(to, jump) {
  n = to; const P = plan(n), was = cur, next = P.pts; svg.setAttribute('width', P.W); svg.setAttribute('height', P.H); main.style.minHeight = P.H + $('play').offsetHeight + 'px';
  for (const k in paths) if (!(k in next)) { paths[k].remove(); delete paths[k]; delete was[k]; }
  for (const k in next) { if (!paths[k]) { paths[k] = document.createElementNS(NS, 'path'); svg.append(paths[k]); }
    const age = k[0] === 's' ? 0 : (n - 1 - k) / (n - 1), pc = Math.round(100 - age * 62); paths[k].style.stroke = `color-mix(in srgb, var(--mark) ${pc}%, var(--bg))`; }
  const keep = new Set();
  for (const l of P.labels) { keep.add(l.key);
    const e = el(l.key, () => { if (l.p || l.sec != null) { const a = document.createElement('a'); a.href = l.p ? l.p.url : l.url; if (l.p) a.dataset.i = l.p.i; a.textContent = l.sec || l.p.title; return a; } const b = document.createElement('button'); b.type = 'button'; b.className = l.cls; b.dataset.key = l.cls === 'f' ? l.f : l.b; return b; });
    e.dataset.f = l.f || ''; e.dataset.b = l.b || ''; if (l.cls) { e.textContent = l.text; e.dataset.learned = l.learned || ''; e.setAttribute('aria-pressed', focus === e.dataset.key); } if (l.sec) { e.style.fontSize = l.small ? '1rem' : 'clamp(1rem,1.5vw,1.35rem)'; e.style.width = 'max-content'; e.style.maxWidth = l.w + 'px'; e.style.whiteSpace = 'normal'; }
    if (l.p) { e.className = (l.big ? 'big' : '') + (l.isNew ? ' new' : ''); e.innerHTML = esc(l.p.title); e.style.width = l.big ? l.w + 'px' : ''; e.style.maxWidth = l.w + 'px'; e.style.whiteSpace = l.big || l.small || P.W < 1200 ? 'normal' : 'nowrap'; e.style.fontSize = l.big ? '' : l.small ? '1rem' : Math.max(16.5, Math.min(24, P.rh * .42)) + 'px'; }
    e.style.left = l.x + 'px'; e.style.top = l.y + 'px'; e.style.transform = l.big ? 'translateY(-100%)' : 'translateY(-50%)'; }
  for (const k in els) if (!keep.has(k)) { els[k].remove(); delete els[k]; }
  const t0 = performance.now(), from = {}; for (const k in next) from[k] = was[k] || [...next[k].slice(0, 3), next[k][3], next[k][3], next[k][3], next[k][2] + 10, next[k][2] + 20, next[k][2] + 30, 0];
  cancelAnimationFrame(raf); const frame = t => { let u = jump || calm.matches ? 1 : Math.min(1, (t - t0) / 700); u = u < 0 ? 0 : u; const e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; cur = {};
    for (const k in next) { cur[k] = next[k].map((v, j) => from[k][j] + (v - from[k][j]) * e); paths[k].setAttribute('d', d(cur[k])); paths[k].setAttribute('stroke-width', P.w); } if (u < 1) raf = requestAnimationFrame(frame); };
  jump || calm.matches ? frame(t0) : raf = requestAnimationFrame(frame);
  $('step').value = n; tell(); light();
}
// 글이 한 편뿐일 때: 선이 제목의 밑줄이 되고, 그 글의 부분마다 갈라진다
const PART = POSTS[0].parts;
function first(W, H0, small, tx, logo, base) {
  const room = Math.floor(innerHeight - base - document.querySelector('footer').offsetHeight) - 2, N = Math.max(1, PART.length), g = small ? 1.7 : 2.6, w = g * 1.12, pts = {}, labels = [], H = small ? Math.max(room, 190 + PART.length * 50) : Math.max(room, 480), yy = small ? 150 : H * .5, x0 = small ? tx + 40 : W * .13, x3 = small ? tx + 64 : W * .665, rh = small ? 50 : Math.min(74, (H - 70) / N);
  PART.forEach((s, k) => { const o = (k - (N - 1) / 2) * g, y = small ? yy + 60 + k * rh : H / 2 + (k - (N - 1) / 2) * rh, head = [logo.left - 4, logo.bottom - base - 12 + k * 1.2, tx + (N - 1 - k) * g];
    pts['s' + k] = small ? [...head, y, y, y, x0 - 14, x0 - 8, x0 - 2, 0] : [...head, yy + o, yy + o, y, x0, W * .56, x3, 0];
    labels.push({key:'x' + k, sec:s.name, url:POSTS[0].url + '#' + s.id, w:W - (small ? x0 : x3) - 26, x:(small ? x0 : x3) + 10, y, small}); });
  labels.push({key:'t0', p:POSTS[0], big:1, x:x0 + 4, y:small ? yy : yy - N * g / 2 - 8, w:small ? W - x0 - 20 : W * .43}); return {W, H, w, small, pts, labels};
}
const on = e => !focus || e.dataset.f === focus || e.dataset.b === focus;
function light() { map.querySelectorAll('[data-f]').forEach(e => { e.classList.toggle('dim', !on(e) && !(e.dataset.key && map.querySelector(`.b[data-key="${focus}"][data-f="${e.dataset.key}"]`))); if (e.dataset.key) e.setAttribute('aria-pressed', e.dataset.key === focus); }); for (const k in paths) paths[k].classList.toggle('dim', !!els['t' + k] && !on(els['t' + k])); }
// 아래 줄: 갈래를 누르면 모아 보니 알게 된 것, 아니면 그때 바뀐 구조나 새 글을 알린다
function tell() { const b = focus && map.querySelector(`.b[data-key="${focus}"]`), day = POSTS[n - 1].date, prev = n > 1 ? POSTS[n - 2].date : '', c = data.log.filter(l => l.date <= day && l.date > prev).pop();
  $('log').textContent = b ? b.dataset.learned : (c && n > 1 ? `글 ${n}편. ${c.change}` : `글 ${n}편. 새로 넣은 글은 “${POSTS[n - 1].title}”`); }
const stop = () => { clearInterval(timer); timer = 0; $('run').textContent = '처음부터 쌓아 보기'; };
const draw = () => { stop(); const at = decodeURIComponent(location.hash.slice(1)); focus = data.maps.at(-1).fields.some(f => f.id === at || (f.branches || []).some(b => b.id === at)) && POSTS.length > 1 ? at : ''; max = POSTS.length; $('step').max = max; $('play').hidden = max === 1; render(max, true); };
$('run').onclick = () => { if (timer) return stop(); $('run').textContent = '멈추기'; let k = 1; render(1); timer = setInterval(() => { if (k >= max) return stop(); render(++k); }, calm.matches ? 1200 : 950); };
$('step').oninput = e => { stop(); render(+e.target.value); };
map.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { focus = focus === b.dataset.key ? '' : b.dataset.key; light(); tell(); } });
for (const v of ['mouseover', 'focusin']) map.addEventListener(v, e => { const a = e.target.closest('a'); if (a?.dataset.i && els['t' + a.dataset.i] && n > 1) for (const k in paths) paths[k].classList.toggle('dim', k !== a.dataset.i); else light(); }); for (const v of ['mouseleave', 'focusout']) map.addEventListener(v, light);
addEventListener('hashchange', draw); addEventListener('resize', () => render(n, true)); document.body.classList.add('drawn'); draw(); document.fonts?.ready.then(() => render(n, true));
}
