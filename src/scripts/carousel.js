const root = document.querySelector('.families');
if (root) {
  const track = root.querySelector('.categories');
  const cards = [...track.querySelectorAll('.cat')];
  const pause = root.querySelector('[data-pause]');
  const dots = [...root.querySelectorAll('[data-dot]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 767px)');
  let active = 0,
    paused = reduce.matches,
    visible = false,
    hover = false,
    timer,
    drag = null,
    suppress = false;
  function schedule() {
    clearTimeout(timer);
    const focused = track.contains(document.activeElement);
    if (visible && !document.hidden && !paused && !hover && !focused && !drag)
      timer = setTimeout(() => rotate(1), 2600);
  }
  function render() {
    cards.forEach((card, i) => {
      const pos = ((i - active + 7) % 5) - 2;
      const wrap = Math.abs(Number(card.dataset.pos) - pos) > 2;
      card.getAnimations().forEach((a) => {
        if (a.id === 'wrap') a.cancel();
      });
      if (wrap) card.style.transition = 'none';
      card.dataset.pos = String(pos);
      card.style.setProperty('--pos', pos);
      if (wrap) {
        void card.offsetWidth;
        card.style.removeProperty('transition');
      }
      const off = small.matches && Math.abs(pos) > 1;
      card.inert = off;
      card.tabIndex = pos === 0 ? 0 : -1;
      if (wrap && !reduce.matches && !off) {
        const x = pos > 0 ? '55%' : '-55%';
        card.animate(
          [
            { opacity: 0, translate: x + ' 0' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 510, easing: 'ease-out', id: 'wrap' },
        );
      }
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === active)));
    root.querySelector('.carousel-status').textContent = cards[active].innerText.trim();
    schedule();
  }
  function rotate(step) {
    const focused = track.contains(document.activeElement);
    active = (active + step + 5) % 5;
    render();
    if (focused) cards[active].focus({ preventScroll: true });
  }
  function playback(value) {
    paused = value;
    pause.setAttribute('aria-label', paused ? 'Play categories' : 'Pause categories');
    pause.textContent = paused ? '▶' : 'Ⅱ';
    schedule();
  }
  root.querySelector('[data-prev]').onclick = () => rotate(-1);
  root.querySelector('[data-next]').onclick = () => rotate(1);
  pause.onclick = () => playback(!paused);
  dots.forEach((b, i) => {
    b.onclick = () => rotate(i - active);
    b.setAttribute('aria-label', 'Show ' + cards[i].querySelector('strong').textContent);
  });
  root.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      rotate(e.key === 'ArrowRight' ? 1 : -1);
    }
  };
  track.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') {
      hover = true;
      schedule();
    }
  };
  track.onpointerleave = () => {
    hover = false;
    schedule();
  };
  track.onfocusin = schedule;
  track.onfocusout = () => queueMicrotask(schedule);
  track.ondragstart = (e) => e.preventDefault();
  track.onpointerdown = (e) => {
    suppress = false;
    drag = { x: e.clientX, y: e.clientY };
    schedule();
  };
  window.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      suppress = true;
      rotate(dx < 0 ? 1 : -1);
    }
    schedule();
  });
  window.addEventListener('pointercancel', () => {
    drag = null;
    schedule();
  });
  track.addEventListener(
    'click',
    (e) => {
      if (suppress && e.detail) {
        e.preventDefault();
        suppress = false;
      }
    },
    true,
  );
  document.addEventListener('visibilitychange', schedule);
  small.addEventListener('change', render);
  reduce.addEventListener('change', () => playback(reduce.matches));
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    },
    { threshold: 0.1 },
  ).observe(track);
  root.classList.add('cycling');
  playback(paused);
  render();
}
