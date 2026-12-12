const $ = s => document.querySelector(s);
const root = document.documentElement, menu = $('#menu'), nav = $('#nav'), top_ = $('#top');

// Dark / light mode (remembers the choice when the browser allows it)
function setTheme(t) {
  root.dataset.theme = t;
  $('#theme').setAttribute('aria-label', `Switch to ${t === 'dark' ? 'light' : 'dark'} mode`);
  try { localStorage.setItem('theme', t); } catch (e) {}
}
let saved; try { saved = localStorage.getItem('theme'); } catch (e) {}
setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');

// Mobile menu
const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.tagName === 'A') toggle(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

// Active link and back-to-top
function onScroll() {
  let current = 'home';
  document.querySelectorAll('main section').forEach(s => { if (s.getBoundingClientRect().top < 150) current = s.id; });
  nav.querySelectorAll('a[href^="#"]').forEach(a => a.classList.toggle('active', a.hash === '#' + current));
  top_.hidden = scrollY < 500;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
top_.onclick = () => scrollTo({ top: 0 });

// Scroll reveal
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); }
  }));
  document.querySelectorAll('.reveal').forEach(el => { el.classList.add('wait'); io.observe(el); });
}

// Contact form validation, then draft an email
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  let ok = true;
  ['name', 'email', 'message'].forEach(n => {
    const el = f.elements[n], v = el.value.trim();
    let msg = v ? '' : `Please enter your ${n}.`;
    if (v && n === 'email' && !/^\S+@\S+\.\S+$/.test(v)) msg = 'Enter a valid email address.';
    el.nextElementSibling.textContent = msg;
    el.setAttribute('aria-invalid', !!msg);
    if (msg) ok = false;
  });
  if (!ok) return;
  const d = new FormData(f);
  const body = `${d.get('message')}\n\nFrom: ${d.get('name')} (${d.get('email')})`;
  location.href = `mailto:test@example.com?subject=${encodeURIComponent('Portfolio inquiry')}&body=${encodeURIComponent(body)}`;
  $('#status').textContent = 'Your email app should open. The message is not sent until you press Send there.';
});

$('#year').textContent = new Date().getFullYear();
