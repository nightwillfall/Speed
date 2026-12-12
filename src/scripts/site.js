const $ = (s) => document.querySelector(s);
const nav = $('#nav'),
  menu = $('.menu');
function toggle(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
for (const btn of document.querySelectorAll('.night,.theme')) btn.onclick = () => window.__toggleSpeedTheme();
const theme = () =>
  $('.night').setAttribute(
    'aria-label',
    document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode',
  );
theme();
window.addEventListener('speed-theme-change', theme);
const quote = $('#quote'),
  message = quote.querySelector('textarea');
function update() {
  const text = encodeURIComponent(message.value);
  quote
    .querySelectorAll('[data-wa]')
    .forEach((a) => (a.href = 'https://wa.me/' + a.dataset.wa + '?text=' + text));
  quote
    .querySelectorAll('[data-mail]')
    .forEach((a) => (a.href = 'mailto:' + a.dataset.mail + '?subject=Speed%20PWC%20inquiry&body=' + text));
}
message.oninput = update;
quote.querySelector('.close').onclick = () => quote.close();
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-quote]');
  if (!btn) return;
  e.preventDefault();
  const part = document.querySelector('[data-current]')?.dataset.current || btn.dataset.quote;
  message.value = [
    'Hello Speed, please confirm fitment and pricing.',
    part,
    'Model: ',
    'Year: ',
    'Quantity: ',
    location.origin + location.pathname + (part ? location.search : ''),
  ]
    .filter(Boolean)
    .join('\n');
  update();
  quote.showModal();
});
quote.querySelector('[data-copy]').onclick = async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(message.value);
    b.textContent = 'Copied';
  } catch {
    message.select();
    b.textContent = 'Select and copy';
  }
  setTimeout(() => (b.textContent = 'Copy message'), 1800);
};
if ($('.scene')) {
  let n = 0;
  const pics = ['hero/hero-33-light', 'racing/full-lean-33', 'racing/twilight-launch-33'];
  document.querySelectorAll('.slide button').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        n = (n + (i ? 1 : 2)) % 3;
        $('.sea').src = '/assets/' + pics[n] + '.webp';
        $('.rider').hidden = $('.raceNum').hidden = n !== 0;
        $('.progress').firstChild.textContent = '0' + (n + 1);
        $('.progress i').style.background =
          'linear-gradient(90deg,var(--accent) ' + ((n + 1) * 100) / 3 + '%,#ffffff77 0)';
      }),
  );
  for (const img of document.querySelectorAll('.cat img,.storypic img')) {
    const hide = () => (img.hidden = true);
    img.addEventListener('error', hide);
    if (img.complete && !img.naturalWidth) hide();
  }
  $('.find').onsubmit = (e) => {
    const q = $('.find input');
    q.value = q.value.trim();
    if (!q.value) {
      e.preventDefault();
      location.href = '/products/?view=grid';
    }
  };
}
