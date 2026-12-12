import { normalizeSearch as norm, isLegacySearch } from '../lib/product-search.mjs';
const $ = (s) => document.querySelector(s),
  rows = JSON.parse($('.catalog').dataset.items);
const q = $('.qbox input'),
  [brand, system] = document.querySelectorAll('.filters select'),
  [grid, dial] = document.querySelectorAll('.modes button');
const params = new URLSearchParams(location.search);
function preset(el, value) {
  el.value = [...el.options].find((o) => norm(o.value) === norm(value))?.value || '';
}
preset(brand, params.get('brand'));
preset(system, params.get('system') || params.get('category'));
q.value = params.get('q') || (!system.value && params.get('category')) || '';
function render(useDial = false) {
  const t = norm(q.value),
    legacy = isLegacySearch(t),
    active = !!(t || brand.value || system.value);
  $('#notice').textContent = useDial && active ? 'Clear all filters to use the parts dial.' : '';
  useDial = useDial && !active;
  $('#dial').hidden = !useDial;
  $('#list').hidden = useDial;
  for (const b of [grid, dial]) {
    const on = b === (useDial ? dial : grid);
    b.classList.toggle('gridsel', on);
    b.setAttribute('aria-pressed', String(on));
  }
  if (useDial) window.dispatchEvent(new Event('resize'));
  const url = new URL(location.href);
  url.search = '';
  for (const [k, v] of Object.entries({
    q: q.value.trim(),
    brand: brand.value,
    system: system.value,
    view: useDial ? 'dial' : 'grid',
  }))
    if (v) url.searchParams.set(k, v);
  history.replaceState(null, '', url);
  $('.families-grid').hidden = active;
  $('#matches').replaceChildren();
  const matches = rows.filter(
    (r) =>
      (!brand.value || r.brand === brand.value) &&
      (!system.value || r.system === system.value) &&
      (legacy ? r.id === 'p-003' : norm(r.term).includes(t)),
  );
  const rank = (r) =>
    norm(r.ref) === t ? 0 : r.old.some((x) => norm(x) === t) ? 1 : norm(r.ref).includes(t) ? 2 : 3;
  matches.sort((a, b) => rank(a) - rank(b));
  $('.hits span').textContent = !active
    ? $('.families-grid').children.length + ' categories'
    : matches.length
      ? matches.length + ' matching part' + (matches.length === 1 ? '' : 's')
      : 'No matching parts';
  if (!active) return;
  for (const r of matches) {
    const node = $('#hit').content.firstElementChild.cloneNode(true),
      el = (s) => node.querySelector(s);
    if (r.image) {
      const img = new Image();
      img.alt = r.name;
      img.loading = 'lazy';
      img.src = r.image;
      img.onerror = () => (el('.mini').textContent = 'Image unavailable');
      el('.mini').append(img);
    } else el('.mini').textContent = 'Image unavailable';
    el('.sub').textContent = r.brand + ' / ' + r.system;
    el('h3').textContent = r.name;
    el('p').textContent = r.ref ? 'OEM ' + r.ref : r.label;
    el('.past').textContent = r.old.length ? 'Previous OEMs  ' + r.old.join(', ') : r.ref ? r.label : '';
    if (r.spec?.overallLength)
      for (const [label, value] of [
        ['Overall length', r.spec.overallLength],
        ['Spline teeth', r.spec.headTeeth + ' / ' + r.spec.tailTeeth],
      ]) {
        const box = document.createElement('div'),
          strong = document.createElement('strong');
        box.textContent = label;
        strong.textContent = value;
        box.append(strong);
        el('.measures').append(box);
      }
    el('a').href =
      '/products/family/' + r.slug + '/?' + new URLSearchParams(r.ref ? { oem: r.ref } : { id: r.id });
    $('#matches').append(node);
  }
  if (legacy && matches.length) {
    const tip = document.createElement('p');
    tip.className = 'refhelp';
    tip.textContent =
      'Previous reference ' + t + ' maps to current OEM 271002072. Use this number when requesting a quote.';
    $('#matches').append(tip);
  }
}
for (const c of [q, brand, system]) c.oninput = () => render();
$('.hits button').onclick = () => {
  q.value = brand.value = system.value = '';
  render();
  q.focus();
};
grid.onclick = () => render();
dial.onclick = () => render(true);
render(params.get('view') === 'dial');
