// Scroll position moves you from room to room. Words surface out of the mist and sink back into it.
{
const $ = id => document.getElementById(id), clamp = x => Math.min(1, Math.max(0, x)), M = window.MIST || { local: [] };
const ask = $('inquiries'), rooms = [...document.querySelectorAll('main .room')], words = rooms.map(r => r.querySelector('.words'));
/* her name arrives with her, out of the same mist, then floats and leans in the same space */
const name = document.querySelector('h1'), line = document.querySelector('#top p'), nav = document.querySelector('header nav');
M.frame = (a, x, y, t) => {
  nav.style.opacity = a;                                                   // first, so the menu shows even if you scroll away early
  if (scrollY > innerHeight * 1.3 && name.style.opacity === '1') return;
  const far = 1 - a, set = (e, o, dx, dy, k) => { e.style.opacity = o; e.style.filter = o < .99 ? `blur(${((1 - o) * 16).toFixed(1)}px)` : ''; e.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${k.toFixed(4)})`; };
  const u = innerWidth / 100, up = scrollY / innerHeight;
  set(name, a, -x * u * 1.1 + Math.sin(t * .37) * u * .35, -y * u * .6 + Math.sin(t * .53) * u * .28 + far * 34, 1 + far * .09 + up * .10);
  set(line, clamp(a * 1.5 - .5), -x * u * .6 + Math.sin(t * .37 - .5) * u * .2, -y * u * .35 + Math.sin(t * .53 - .6) * u * .2 + far * 20, 1);
  name.style.setProperty('--mist', (100 - (t * 6 % 150)) + '%');
};
if (!document.documentElement.classList.contains('no-gl') && !matchMedia('(prefers-reduced-motion: reduce)').matches) M.frame(0, 0, 0, 20);

const asking = () => location.hash === '#inquiries';
const track = () => {
  if (asking()) {                                                          // the inquiries page: one still room, mist behind the form
    const phone = innerWidth <= 760 || innerWidth / innerHeight <= .9, r = ask.getBoundingClientRect();
    M.s = 2; M.local = M.local.map(() => clamp(-r.top / innerHeight + .3));
    M.full = clamp((innerHeight * .54 - ask.firstElementChild.getBoundingClientRect().top) / (innerHeight * .3)); M.pale = !phone || ask.firstElementChild.getBoundingClientRect().top < 30; M.full *= .3;
    document.body.classList.toggle('pale', M.pale); M.kick?.(); return;
  }
  if (document.documentElement.classList.contains('no-gl')) return;
  const h = innerHeight, wide = innerWidth > 760 && innerWidth / innerHeight > .9, box = rooms.map(r => r.getBoundingClientRect());
  const k = box.map((b, i) => i ? clamp((h * .82 - b.top) / (h * .62)) : 1);
  M.s = k.reduce((a, b) => a + b, -1);
  M.local = box.map(b => clamp((h - b.top) / (b.height + h)));
  words.forEach((w, i) => { const o = clamp((k[i] - .5) / .4) * (1 - clamp((k[i + 1] || 0) / .5));
    w.style.opacity = o; w.style.filter = o > .98 ? '' : `blur(${((1 - o) * 12).toFixed(1)}px)`; w.style.pointerEvents = o < .3 ? 'none' : ''; });
  M.full = clamp((h * .92 - words[2].getBoundingClientRect().top) / (h * .4)) * (1 - k[3]);     // phones: mist closes behind the song list
  const pane = words[2].getBoundingClientRect(); M.full *= .3;             // the glass carries the words now, so the mist can stay thin
  M.pale = wide ? M.s > .6 && M.s < 3.5 : pane.top < 30 && pane.bottom > 40 && k[3] < .4;
  document.body.classList.toggle('pale', M.pale);
  M.kick?.();
};
const show = () => { const on = asking(), was = document.body.classList.contains('asking'); document.body.classList.toggle('asking', on);
  document.title = on ? 'Inquiries, Katriz Trinidad' : 'Katriz Trinidad';
  if (on) scrollTo({ top: 0, behavior: 'instant' }); else if (was) (document.querySelector(location.hash || '#top') || document.body).scrollIntoView({ behavior: 'instant' });
  track(); };
addEventListener('hashchange', show); show();
addEventListener('scroll', track, { passive: true }); addEventListener('resize', track); track();

/* connect Katriz's inquiries address here before launch */
$('inquire').addEventListener('submit', e => { e.preventDefault(); $('sent').textContent = 'This is a preview, so your message was not sent. Inquiries open when the site goes live.'; });

/* connect a mailing list service here before launch */
$('join').addEventListener('submit', e => { e.preventDefault(); $('said').textContent = 'This is a preview, so your email was not saved. The list opens when the site goes live.'; });
}
