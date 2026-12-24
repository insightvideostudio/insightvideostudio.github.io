const $ = s => document.querySelector(s);
const small = matchMedia('(max-width: 820px)').matches;
const tall = matchMedia('(max-aspect-ratio: 4/5)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;

const wa = 'https://wa.me/66800528872?text=' + encodeURIComponent('Hello! I would like to discuss video production for a property project.');
document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa; });

// Hero background
const hero = $('#hero'), motion = $('#motion');
hero.poster = tall ? 'img/hero-m.webp' : 'img/hero.webp';
hero.src = tall ? 'media/hero-m.mp4' : 'media/hero.mp4';
let heroOn = !calm;
const setHero = () => {
  motion.textContent = heroOn ? 'Pause background' : 'Play background';
  heroOn ? hero.play().catch(() => {}) : hero.pause();
};
hero.preload = calm ? 'none' : 'auto';
motion.onclick = () => { heroOn = !heroOn; setHero(); };
setHero();

// Showreel and its chapters
const reel = $('#reel'), player = reel.parentElement, chapters = [...document.querySelectorAll('#strip button')];
reel.src = small ? 'media/showreel-720.mp4' : 'media/showreel-1080.mp4';
const start = t => {
  document.querySelectorAll('.phone video').forEach(v => mute(v, true));
  player.classList.add('playing');
  reel.controls = true;
  if (t != null) {
    if (reel.readyState) reel.currentTime = t;
    else reel.addEventListener('loadedmetadata', () => { reel.currentTime = t; }, { once: true });
  }
  reel.play().catch(() => {});
};
$('#play').onclick = () => { start(); reel.focus(); };
$('#watch').onclick = () => start();
chapters.forEach(b => {
  b.onclick = () => {
    start(+b.dataset.t);
    if (player.getBoundingClientRect().top < 0) player.scrollIntoView();
  };
});
reel.ontimeupdate = () => chapters.forEach(b => {
  const a = +b.dataset.t, e = +b.dataset.e, t = reel.currentTime;
  b.style.setProperty('--p', Math.min(1, Math.max(0, (t - a) / (e - a))));
  b.classList.toggle('on', t >= a && t < e);
});

// Vertical reels
const phones = [...document.querySelectorAll('.phone')];
function mute(v, m) {
  v.muted = m;
  v.nextElementSibling.textContent = m ? 'Play sound' : 'Mute';
}
phones.forEach(p => {
  const v = p.firstElementChild;
  p.onclick = () => {
    const m = !v.muted;
    phones.forEach(q => mute(q.firstElementChild, true));
    mute(v, m);
    if (!m) reel.pause();
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(() => {});
  };
});

// Play background and vertical videos only while they are on screen
const seen = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting: on }) => {
  if (v === hero) return on && heroOn ? v.play().catch(() => {}) : v.pause();
  if (!on) { mute(v, true); return v.pause(); }
  if (calm) return;
  if (!v.src) v.src = v.dataset.src;
  v.play().catch(() => {});
}), { threshold: .15 });
[hero, ...phones.map(p => p.firstElementChild)].forEach(v => seen.observe(v));

// Stills: rows are justified by aspect ratio
const L = 1.5, P = 2 / 3;
const groups = [
  ['Villa', [
    [['villa-pool', L, 'Long pool between thatched villa pavilions'], ['villa-shade', P, 'Sun loungers under a parasol by the pool']],
    [['villa-bath', L, 'Stone bathroom with freestanding tub'], ['villa-tub', P, 'Freestanding tub against a stone wall'], ['villa-loungers', L, 'Pool terrace seen through glass doors']],
    [['villa-living', L, 'Living room opening to the garden'], ['villa-terrace', L, 'Pool and stone-clad wing of the villa'], ['villa-garden', L, 'Tropical plants against a slate wall']]]],
  ['Condominium', [
    [['condo-aerial', L, 'Aerial view of a condominium among palm trees'], ['condo-pool', L, 'Loungers standing in a lagoon pool']],
    [['condo-lobby', L, 'Lobby with globe chandeliers'], ['condo-bedroom', L, 'Bedroom with warm wall lighting'], ['condo-court', L, 'Pool deck below the condominium']]]],
  ['Sales team and show unit', [
    [['team-model', L, 'Sales manager beside an architectural model'], ['team-tour', P, 'Presenting a show unit kitchen']],
    [['team-plans', L, 'Team reviewing floor plans'], ['team-tablet', P, 'Interior render on a tablet'], ['team-board', L, 'Presenting a materials board']]]],
];
const photos = [];
for (const [name, rows] of groups) {
  const h = document.createElement('h3');
  h.textContent = name;
  $('#gallery').append(h);
  for (const row of rows) {
    const d = document.createElement('div');
    d.className = 'row';
    for (const [file, ratio, alt] of row) {
      const i = photos.push({ file, alt }) - 1;
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--r', ratio);
      const im = new Image();
      im.loading = 'lazy';
      im.alt = alt;
      im.sizes = row.length === 2 ? '(max-width: 600px) 100vw, 60vw' : '(max-width: 600px) 100vw, 40vw';
      const w = ratio === P ? [600, 1280] : [900, 1920];
      im.srcset = `img/${file}-s.webp ${w[0]}w, img/${file}.webp ${w[1]}w`;
      im.src = `img/${file}.webp`;
      b.append(im);
      b.onclick = () => { show(i); box.showModal(); };
      d.append(b);
    }
    $('#gallery').append(d);
  }
}

// Photo viewer
const box = $('#box'), big = $('#big');
let at = 0;
function show(i) {
  at = (i + photos.length) % photos.length;
  big.src = `img/${photos[at].file}.webp`;
  big.alt = photos[at].alt;
}
$('.x').onclick = () => box.close();
$('.prev').onclick = () => show(at - 1);
$('.next').onclick = () => show(at + 1);
box.onclick = e => { if (e.target === box) box.close(); };
box.onkeydown = e => {
  if (e.key === 'ArrowLeft') show(at - 1);
  if (e.key === 'ArrowRight') show(at + 1);
};
let x0 = 0;
box.ontouchstart = e => { x0 = e.touches[0].clientX; };
box.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
};
