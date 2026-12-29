// One stage, a few films, one empty place. No library, no outside request.
const all = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, main = document.querySelector('main');
const strip = document.querySelector('.strip'), row = document.querySelector('.row'), films = all('.film'), toys = all('.toy'), video = films.map((f) => f.querySelector('video')), note = document.querySelector('.note'), light = document.querySelector('.light');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), LAST = films.length - 1, tap = matchMedia('(hover: hover)').matches ? 'Click' : 'Tap';
let now = 0, loud = false, held = calm.matches || !!navigator.connection?.saveData, heading = null; // heading: the place the row is gliding to by itself

const button = (cls, act) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.onclick = (e) => { e.stopPropagation(); act(); }; return b; };
films.forEach((f, i) => { const v = video[i]; if (!v) return; const box = v.parentElement;
  box.append(f.sound = button('pill', () => (loud && !held ? quiet() : sing())), f.hold = button('hold', () => (held ? go() : rest())));
  v.onclick = () => (loud ? (held ? go() : rest()) : sing()); v.onended = () => show(i + 1); v.onplay = v.onpause = words;
  if (calm.matches) { v.poster && (v.poster = v.dataset.still); v.dataset.poster = v.dataset.still; } });

function words() { const f = films[now], on = loud && !held; root.classList.toggle('loud', on && !!video[now]); if (on) room();
  films.forEach((g) => { g.classList.toggle('on', on); g.classList.toggle('rest', held); if (!g.sound) return; g.sound.textContent = on ? 'Mute' : held ? (loud ? 'Play' : `${tap} to play`) : `${tap} for sound`; g.hold.textContent = held ? 'Play' : 'Pause'; }); }
const aside = all('h1, .say, .go, .made'); // what steps aside on a phone while a film speaks: each one gives back exactly its own height
function room() { aside.forEach((e) => { if (!e.style.getPropertyValue('--c')) e.style.setProperty('--c', e.offsetHeight + 'px'); }); }

function start(v) { v.muted = !loud; const p = v.play(); p && p.catch((e) => { if (e.name !== 'NotAllowedError' || films[now].contains(v) === false) return; if (loud) { loud = false; words(); start(v); } else { held = true; words(); } }); }
function go() { held = false; video[now] && start(video[now]); words(); }
function rest() { held = true; video[now]?.pause(); words(); }
function quiet() { loud = false; video[now].muted = true; words(); }
function sing() { // from the first word on; the other films may speak from now on too (a phone only allows that inside a touch)
  if (!loud) video.forEach((v, i) => { if (v && i !== now && v.readyState === 0) v.load(); }); loud = true; held = false; const v = video[now]; if (v.currentTime > 0.4) v.currentTime = 0; start(v); words(); }

function follow(t) { if (t.parentElement === row) row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: calm.matches ? 'instant' : 'smooth' }); } // the running film's hero comes into view

function show(i, glide = true) { i = Math.max(0, Math.min(LAST, i)); const old = now, had = films[old].contains(document.activeElement) && document.activeElement !== strip; rich();
  if (i !== old && video[old]) { video[old].pause(); if (video[old].readyState) video[old].currentTime = 0; } now = i;
  films.forEach((f, k) => (f.inert = k !== i)); toys.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
  follow(toys[i]); note.textContent = films[i].dataset.note; light.style.backgroundColor = films[i].dataset.light;
  if (glide) { heading = i; strip.scrollTo({ left: i * strip.clientWidth, behavior: calm.matches ? 'instant' : 'smooth' }); }
  if (video[i]) { if (!held) { if (i === old && video[i].readyState) video[i].currentTime = 0; start(video[i]); } } if (had) (films[i].sound || films[i].querySelector('a')).focus({ preventScroll: true }); words(); }

toys.forEach((t, i) => t.addEventListener('click', () => { t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); if (video[i]) held = false; show(i); }));
toys.forEach((t) => t.addEventListener('animationend', (e) => e.animationName === 'hop' && t.classList.remove('hop')));
document.querySelector('.go').addEventListener('click', () => show(LAST)); // the email opens; behind it waits the empty place with the address in plain letters

// swiping is the browser's own scrolling; we only look where it comes to rest
let still; const place = () => Math.round(strip.scrollLeft / strip.clientWidth);
strip.addEventListener('scroll', () => { clearTimeout(still); still = setTimeout(() => { const i = place(); if (heading !== null) { if (i === heading) heading = null; else return; } if (i !== now) show(i, false); }, 90); }, { passive: true });
for (const e of ['pointerdown', 'touchstart', 'wheel']) strip.addEventListener(e, () => (heading = null), { passive: true });
addEventListener('resize', () => { aside.forEach((e) => e.style.removeProperty('--c')); strip.scrollTo({ left: now * strip.clientWidth, behavior: 'instant' }); });
addEventListener('keydown', (e) => { if (e.altKey || e.ctrlKey || e.metaKey) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(now + d); } });
document.addEventListener('visibilitychange', () => { const v = video[now]; if (!v || held) return; document.hidden ? v.pause() : start(v); });

// the pictures of the other places come when the first film is running
let full = false; function rich() { if (full) return; full = true; video.forEach((v) => v?.dataset.poster && (v.poster = v.dataset.poster)); all('img[data-src]').forEach((i) => (i.src = i.dataset.src)); }
if (matchMedia('(min-aspect-ratio: 1/1)').matches) all('.row img[data-src]').forEach((i) => (i.src = i.dataset.src)); // a wide screen shows the whole row at once, a phone gets the last two after the film has started
films.forEach((f, k) => (f.inert = k !== 0)); words(); if (!held) start(video[0]); video[0].addEventListener('playing', () => setTimeout(rich, 600), { once: true }); setTimeout(rich, 4000);
