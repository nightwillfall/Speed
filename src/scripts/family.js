import { normalizeSearch as norm, isLegacySearch } from '../lib/product-search.mjs';
const $ = (s) => document.querySelector(s),
  data = $('[data-variants]').dataset,
  items = JSON.parse(data.variants);
const opts = $('#options'),
  choices = $('#choices'),
  filter = $('#choices input'),
  copy = $('#copy'),
  pic = $('.studio img'),
  zoom = $('#zoom'),
  draw = $('.picfoot a'),
  link = $('.ctas a');
const from = document.referrer && new URL(document.referrer);
if (from && from.origin === location.origin && from.pathname === '/products/') {
  const q = from.searchParams.get('q');
  $('.back').href = from.href;
  if (q) $('.back').textContent = '← Back to results for “' + q + '”';
  $('.back').onclick = (e) => {
    if (history.length > 1) {
      e.preventDefault();
      history.back();
    }
  };
}
let current, timer;
function expand(open) {
  choices.hidden = !open;
  opts.setAttribute('aria-expanded', String(open));
  if (open) filter.focus();
}
opts.onclick = () => expand(choices.hidden);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !choices.hidden) {
    expand(false);
    opts.focus();
  }
});
function gallery(v) {
  const pics = v?.id === 'p-003' ? [4, 1, 2, 3, 0].map((i) => v.images[i]).filter(Boolean) : v?.images || [];
  const drawing = pics.find((url) => url.startsWith('/assets/products/') && v.spec);
  const thumbs = $('.thumbs'),
    enlarge = $('.studio button');
  thumbs.replaceChildren();
  function show(i) {
    const url = pics[i];
    pic.hidden = enlarge.hidden = !url;
    $('.missing').hidden = !!url;
    $('.picfoot span').textContent = url ? i + 1 + ' / ' + pics.length : '';
    if (url) {
      pic.src = url;
      pic.alt = v.name + ' ' + v.displayOem;
    } else pic.removeAttribute('src');
    Array.from(thumbs.children).forEach((b, k) => b.classList.toggle('sel', i === k));
  }
  pic.onerror = () => {
    show(-1);
    draw.hidden = true;
  };
  function open(src) {
    $('#zoom img').src = src;
    zoom.showModal();
  }
  enlarge.onclick = () => open(pic.src);
  draw.hidden = !drawing;
  draw.href = drawing || '#';
  draw.onclick = (e) => {
    e.preventDefault();
    open(drawing);
  };
  pics.forEach((src, i) => {
    const b = document.createElement('button'),
      img = new Image();
    img.src = src;
    img.alt = 'Photo ' + (i + 1);
    b.append(img);
    b.onclick = () => show(i);
    thumbs.append(b);
  });
  show(0);
}
$('#zoom button').onclick = () => zoom.close();
function set(v, notice = 'Choose an option') {
  current = v;
  clearTimeout(timer);
  gallery(v);
  const url = new URL(location.href);
  url.search = '';
  if (v) url.searchParams.set(v.hasOem ? 'oem' : 'id', v.hasOem ? v.oem : v.id);
  history.replaceState(null, '', url);
  $('#brand').textContent = v?.brand || 'Confirm fitment';
  opts.textContent = v ? (v.hasOem ? 'OEM ' + v.oem : v.shortLabel) : 'Choose a part';
  copy.disabled = $('.ctas button').disabled = !v;
  copy.textContent = v && !v.hasOem ? 'Copy part name' : 'Copy';
  link.hidden = !v;
  link.removeAttribute('href');
  $('.legacy').textContent = !v
    ? notice
    : v.legacyReferences.length
      ? 'Previous OEMs   ' + v.legacyReferences.join(', ')
      : '';
  $('dl').replaceChildren();
  $('.specinfo').dataset.current = '';
  if (!v) return;
  link.href = v.alibabaUrl || data.store;
  link.textContent = v.hasDirectAlibabaUrl ? 'View on Alibaba ↗' : 'Visit Alibaba Store ↗';
  const s = v.spec || {};
  const fields = [
    ['Overall length', s.overallLength],
    ['Spline teeth (head / tail)', s.headTeeth && s.tailTeeth ? s.headTeeth + ' / ' + s.tailTeeth : null],
    ['Rotary ring position', s.rotaryRingPosition],
    ['Diameter', s.diameter],
    ['Finish', s.colorOrFinish],
    ['Model reference', s.platformHint],
  ].filter((x) => x[1]);
  if (!fields.length)
    fields.push(['Option', s.sizeBadge || v.shortLabel], ['Dimensions', 'Confirm with Speed']);
  for (const [label, val] of fields) {
    const row = document.createElement('div'),
      dt = document.createElement('dt'),
      dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = val;
    row.append(dt, dd);
    $('dl').append(row);
  }
  $('.specinfo').dataset.current = [
    v.brand,
    v.name,
    v.hasOem ? 'OEM ' + v.oem : v.shortLabel,
    ...fields.map((x) => x.join(': ')),
  ].join('\n');
}
function render() {
  const t = norm(filter.value);
  const rows = items.filter((v) =>
    norm(
      [v.displayOem, v.shortLabel, v.brand, ...v.legacyReferences, ...Object.values(v.spec || {})].join(' '),
    ).includes(t),
  );
  const list = $('#variants');
  list.replaceChildren();
  if (!rows.includes(current) && current)
    set(null, rows.length ? 'Select a matching option' : 'No matching options');
  if (!rows.length) list.textContent = 'No matching options';
  for (const v of rows) {
    const b = document.createElement('button');
    b.textContent = [v.brand, v.displayOem, v.hasOem ? v.shortLabel : ''].join('   ');
    b.onclick = () => {
      set(v);
      expand(false);
      opts.focus();
    };
    list.append(b);
  }
}
filter.oninput = render;
$('#clear').onclick = () => {
  filter.value = '';
  render();
  filter.focus();
};
copy.onclick = async () => {
  const v = current,
    value = v.hasOem ? v.oem : v.name;
  try {
    await navigator.clipboard.writeText(value);
    if (v === current) {
      const label = copy.textContent;
      copy.textContent = 'Copied';
      timer = setTimeout(() => (copy.textContent = label), 1500);
    }
  } catch {
    if (current === v) window.prompt('Select and copy', value);
  }
};
const args = new URLSearchParams(location.search),
  oem = norm(args.get('oem'));
const initial = args.has('brand')
  ? items.find((v) => norm(v.brand) === norm(args.get('brand')))
  : args.has('id')
    ? items.find((v) => v.id === args.get('id'))
    : args.has('oem')
      ? items.find(
          (v) =>
            v.hasOem &&
            (norm(v.oem) === oem ||
              v.legacyReferences.some((x) => norm(x) === oem) ||
              (isLegacySearch(oem) && v.id === 'p-003')),
        )
      : items[0];
set(initial, 'Unknown reference. Please select an option.');
render();
