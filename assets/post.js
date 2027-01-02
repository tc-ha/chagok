// 글 화면: 옆 칸 차례와 각주, 남은 시간, 다시 나온 낱말의 뜻, 형광펜만 읽기
{
const root = document.body, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)'), wide = matchMedia('(min-width:1180px)');
const body = $('.post .body'), where = $('.where'), toc = $('.toc'), side = $('.side'), pens = $('.pens'), secs = $$('.sec'), links = $$('.toc a');
// 화면의 문구. 영어판은 html의 lang이 en이다
const EN = document.documentElement.lang === 'en';
const T = EN ? {short:'Highlights only', left:m => `${m} min left`, done:'Almost done', fold:'Show highlights only', more:'Read all of this part'}
  : {short:'형광펜만 보는 중', left:m => `${m}분 남음`, done:'거의 다 읽음', fold:'형광펜만 남기기', more:'이 부분 다 읽기'};
root.classList.add('ready');
// 앞 부분에서 뜻을 밝힌 낱말이 뒤에 나오면 부분마다 한 번씩 누를 수 있게 한다
// 한글은 조사가 붙으므로 글자로 찾고, 영어는 다른 낱말의 일부에 걸리지 않게 낱말 단위로 찾는다
const find = (text, word) => EN ? text.search(new RegExp(`(?<![\\w-])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`)) : text.indexOf(word);
const terms = JSON.parse($('#terms').textContent) || {}, known = new Set();
for (const sec of secs) {
  for (const word of known) {
    const walk = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT); let t;
    while ((t = walk.nextNode())) { const i = find(t.data, word); if (i < 0 || t.parentElement.closest('h2,.ans,strong,figure,table,button,mark')) continue;
      const at = t.splitText(i); at.splitText(word.length); const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.textContent = word; b.setAttribute('aria-expanded', 'false'); at.replaceWith(b); break; }
  }
  sec.querySelectorAll('strong').forEach(s => { if (terms[s.textContent]) known.add(s.textContent); });
}
// 각주를 처음 나온 문장 옆에 놓고, 겹치면 아래로 민다
const notes = {}, cards = [];
$$('.footnotes li').forEach((l, k) => { const c = l.cloneNode(true); c.querySelectorAll('.footnote-backref').forEach(a => a.remove()); notes[l.id] = {n:k + 1, html:c.innerHTML.replace(/<\/?p>/g, '').replace(/(&nbsp;|\s)+$/, '')}; });
const idOf = a => decodeURIComponent(a.hash.slice(1)), seen = new Set();
$$('sup a').forEach(a => { const id = idOf(a); if (!notes[id] || seen.has(id)) return; seen.add(id); const p = document.createElement('p'); p.innerHTML = `<b>${notes[id].n}</b>${notes[id].html}`; side.append(p); cards.push([a, p]); });
const place = () => { if (!wide.matches) return; const t0 = side.getBoundingClientRect().top; let low = 0; for (const [a, p] of cards) { const y = Math.max(low, a.getBoundingClientRect().top - t0 - 6); p.style.top = y + 'px'; low = y + p.offsetHeight + 16; } };
const total = +where.dataset.min;
const spy = () => {
  let k = 0; secs.forEach((s, j) => { if (s.getBoundingClientRect().top < innerHeight * .35) k = j; });
  links.forEach((l, j) => j === k ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  const r = body.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))), left = Math.round(total * (1 - p)), say = root.classList.contains('short') ? T.short : left ? T.left(left) : T.done;
  where.style.setProperty('--p', p * 100 + '%'); where.classList.toggle('up', r.top < 40);
  if (links[k]) where.querySelector('b').textContent = links[k].textContent;
  where.querySelector('span').textContent = say;
  $('.left').textContent = p > 0 ? say : '';
};
const shut = () => { $$('.inline-note').forEach(e => e.remove()); $$('.body [aria-expanded=true]').forEach(e => e.setAttribute('aria-expanded', 'false')); };
const bubble = (after, html, btn) => { const was = btn.getAttribute('aria-expanded') === 'true'; shut(); if (!was) { const d = document.createElement('aside'); d.className = 'inline-note'; d.setAttribute('role', 'status'); d.innerHTML = html; after.after(d); btn.setAttribute('aria-expanded', 'true'); } place(); };
document.addEventListener('click', e => {
  const f = e.target.closest('sup a'), t = e.target.closest('.term'), l = e.target.closest('.toc a'), more = e.target.closest('.more');
  if (f && notes[idOf(f)]) { e.preventDefault(); const card = cards.find(c => c[0] === f), x = notes[idOf(f)]; if (wide.matches && card) { card[1].classList.add('hot'); setTimeout(() => card[1].classList.remove('hot'), 1600); } else bubble(f.closest('.scroll,ul,ol,p,figure'), `<b>${x.n}</b> ${x.html}`, f); }
  if (t) { bubble(t.closest('ul,ol,p'), '<b></b>: <span></span>', t); const d = $('.inline-note'); if (d) { d.firstChild.textContent = t.textContent; d.lastChild.textContent = terms[t.textContent]; } }
  if (l) toc.classList.remove('open'), where.setAttribute('aria-expanded', 'false');
  if (more) { const all = more.parentElement.classList.toggle('all'); more.textContent = all ? T.fold : T.more; more.setAttribute('aria-expanded', all); }
});
where.onclick = () => where.setAttribute('aria-expanded', toc.classList.toggle('open'));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (toc.classList.contains('open')) { toc.classList.remove('open'); where.setAttribute('aria-expanded', 'false'); where.focus(); } else shut(); });
addEventListener('scroll', spy, {passive:true}); for (const v of ['resize', 'load']) addEventListener(v, () => { place(); spy(); }); new ResizeObserver(place).observe(body); document.fonts?.ready.then(place);
// 형광펜: 문장이 화면에 들어올 때 그어지고, 아래 단추로 그 문장만 남긴다
const marks = $$('.body mark');
if (marks.length && pens) {
  for (const m of marks) { const p = m.closest('p,li'); p.classList.add('key'); if (p.matches('li')) p.parentElement.classList.add('keys'); for (const c of [...p.childNodes]) if (c !== m) { const s = document.createElement('span'); s.className = 'rest'; c.replaceWith(s); s.append(c); } }
  secs.forEach(s => { if (!s.querySelector('mark')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'more'; b.textContent = T.more; b.setAttribute('aria-expanded', 'false'); s.append(b); });
  if (!calm.matches) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -12%'}); marks.forEach(m => { if (m.getBoundingClientRect().top > innerHeight) m.classList.add('wait'); io.observe(m); }); }
  pens.dataset.on = '';
  pens.onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset.v === 'short', here = secs.find(x => x.getBoundingClientRect().bottom > 90); shut();
    root.classList.toggle('short', s); secs.forEach(x => x.classList.remove('all')); $$('.more').forEach(b => { b.textContent = T.more; b.setAttribute('aria-expanded', 'false'); }); pens.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (scrollY > 200) here?.scrollIntoView({behavior:'instant'}); place(); spy(); };
}
place(); spy();
}
