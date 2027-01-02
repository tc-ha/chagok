// 첫 화면의 지도. 자리는 모두 CSS가 잡고, 여기서는 목록만 만든다. 자료는 layouts/_partials/map.html이 data/map.toml에서 만들어 준다
{
const FEW = 12;      // 글이 이만큼일 때까지는 제목을 모두 보인다. 넘으면 분야, 갈래, 최근 글만 보인다
const RECENT = 3;    // 그때 함께 보이는 최근 글의 수
const ROOM = {wide:12, small:8};  // 갈래가 화면에 이만큼까지 보인다. 넘으면 새 글이 있는 분야만 펼친다
const $ = i => document.getElementById(i), map = $('map'), wide = matchMedia('(min-width:900px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const data = JSON.parse($('map-data').textContent), POSTS = data.posts;
// 화면의 문구. 영어판은 /en/ 아래에 있고 html의 lang이 en이다
const T = {
  ko:{root:'', posts:k => `${k}편`, others:'그 밖의 글', recent:'최근 글', play:'처음부터 쌓아 보기', stop:'멈추기', log:(k, c) => `글 ${k}편. ${c}`, added:(k, t) => `글 ${k}편. 새로 넣은 글은 “${t}”`},
  en:{root:'/en', posts:k => k === 1 ? '1 post' : `${k} posts`, others:'Other posts', recent:'Latest posts', play:'Watch it grow', stop:'Stop', log:(k, c) => `${T.posts(k)}. ${c}`, added:(k, t) => `${T.posts(k)}. Just added: “${t}”`},
}[document.documentElement.lang];
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// 글이 n편이던 때의 지도. 구조를 바꾸기 전 모습은 data/past에 남아 있고, 그 날짜 전의 글까지는 옛 구조로 그린다. 갈래 안에서는 새 글이 위에 온다
function tree(n) {
  const day = POSTS[n - 1].date, now = data.maps.find(m => !m.until || day < m.until), out = [];
  const get = l => (l || []).map(s => POSTS.findIndex(p => p.slug === s)).filter(i => i >= 0 && i < n).sort((a, b) => b - a).map(i => POSTS[i]);
  for (const f of now.fields) {
    const branches = [], alone = get(f.posts);
    for (const b of f.branches || []) { const posts = get(b.posts); posts.length > 1 ? branches.push({...b, posts}) : alone.push(...posts); }
    if (branches.length || alone.length) out.push({id:f.id, name:f.name, branches, alone, all:[...branches.flatMap(b => b.posts), ...alone]});
  }
  return out;
}
let n, max, timer; const toggled = new Set();
// 글이 많을수록 가지가 굵다
const count = k => ` <small>${T.posts(k)}</small>`, thick = k => ` style="--w:${Math.min(11, 3 + k)}px"`, li = (c, s, id, k = 1) => `<li class="${c}"${id ? ` id="${id}"` : ''}${thick(k)}>${s}</li>`;
function render(to) {
  n = to; const t = tree(n), last = POSTS[n - 1], few = n <= FEW, now = l => l.includes(last) ? ' now' : '';
  const link = p => `<a href="${p.url}">${esc(p.title)}</a>`, item = p => `<li${p === last ? ' class="new"' : ''}>${link(p)}</li>`;
  map.className = few ? 'few' : 'many';
  if (few) map.innerHTML = t.map(f => `<section id="${f.id}"><h2>${esc(f.name)}${count(f.all.length)}</h2><ul>${
    f.branches.map(b => li('b' + now(b.posts), `<div class="head"><h3><a href="${T.root}/topics/${b.id}/" data-b="${b.id}">${esc(b.name)}${count(b.posts.length)}</a></h3><p>${esc(b.learned)}</p></div><ul class="posts">${b.posts.map(item).join('')}</ul>`, b.id, b.posts.length)).join('')}${
    f.alone.map(p => li('b alone' + now([p]) + (p === last ? ' new' : ''), link(p))).join('')}</ul></section>`).join('');
  else {
    const rows = t.reduce((s, f) => s + f.branches.length + (f.alone.length ? 1 : 0), 0), fold = rows > ROOM[wide.matches ? 'wide' : 'small'];
    const field = f => {
      const open = !fold || !!now(f.all) !== toggled.has(f.id), name = esc(f.name) + count(f.all.length);
      return `<section id="${f.id}"${open ? '' : ` class="shut"${thick(f.all.length)}`}><h2>${fold ? `<button type="button" data-f="${f.id}" aria-expanded="${open}">${name}</button>` : name}</h2>${open ? `<ul>${
        f.branches.map(b => li('b' + now(b.posts), `<a href="${T.root}/topics/${b.id}/" data-b="${b.id}">${esc(b.name)}${count(b.posts.length)}</a>`, b.id, b.posts.length)).join('')}${
        f.alone.length ? li('b rest' + now(f.alone), `<a href="${T.root}/topics/${f.id}/#rest" data-b="${f.id}">${T.others}${count(f.alone.length)}</a>`, '', f.alone.length) : ''}</ul>` : ''}</section>`; };
    map.innerHTML = `<section class="recent"><h2>${T.recent}</h2><ul class="posts">${POSTS.slice(n - RECENT, n).reverse().map(item).join('')}</ul></section><div class="fields">${t.map(field).join('')}</div>`;
  }
  $('step').value = n;
  const prev = n > 1 ? POSTS[n - 2].date : '', c = data.log.filter(l => l.date <= last.date && l.date > prev).pop();
  $('log').textContent = c && n > 1 ? T.log(n, c.change) : T.added(n, last.title);
}
const stop = () => { clearInterval(timer); timer = 0; $('run').textContent = T.play; };
$('run').onclick = () => { if (timer) return stop(); $('run').textContent = T.stop; let k = 1; render(1); timer = setInterval(() => k >= max ? stop() : render(++k), calm.matches ? 1200 : Math.max(120, Math.min(950, 12000 / max))); };
$('step').oninput = e => { stop(); render(+e.target.value); };
map.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.f; toggled.has(id) ? toggled.delete(id) : toggled.add(id); render(n); map.querySelector(`[data-f="${id}"]`).focus(); });
max = POSTS.length; $('step').max = max; $('play').hidden = max === 1; document.body.classList.add('drawn'); render(max); wide.addEventListener?.('change', () => render(n));
}
