document.documentElement.classList.add('js');

// Phone menu
(function () {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('siteMenu');

  function setOpen(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

// Home page photo carousel
(function () {
  const carousel = document.getElementById('heroCarousel');
  if (!carousel) return;

  const DELAY = 5000;
  const list = carousel.querySelector('.carousel-slides');
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  const dots = [...carousel.querySelectorAll('.carousel-dot')];
  const toggle = carousel.querySelector('[data-carousel="toggle"]');
  let current = 0;
  let timer = null;
  let hovering = false;
  // Visitors who ask their device for less motion start on a still photo
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load(index) {
    const img = slides[(index + slides.length) % slides.length].querySelector('img');
    if (!img.dataset.src) return;
    img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    load(current);
    load(current + 1);
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    const running = !paused && !hovering && !document.hidden && !carousel.querySelector(':focus-visible');
    if (running) timer = setTimeout(() => show(current + 1), DELAY);
  }

  function setPaused(value) {
    paused = value;
    carousel.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    // Only announce photo changes the visitor asked for
    list.setAttribute('aria-live', paused ? 'polite' : 'off');
    schedule();
  }

  carousel.querySelector('[data-carousel="prev"]').addEventListener('click', () => show(current - 1));
  carousel.querySelector('[data-carousel="next"]').addEventListener('click', () => show(current + 1));
  toggle.addEventListener('click', () => setPaused(!paused));
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));

  carousel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
  carousel.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => setTimeout(schedule));
  document.addEventListener('visibilitychange', schedule);

  let startX = 0;
  carousel.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const distance = startX - e.changedTouches[0].clientX;
    if (Math.abs(distance) > 40) show(current + (distance > 0 ? 1 : -1));
  });

  setPaused(paused);
  // Fetch the second photo once the page itself has finished loading
  window.addEventListener('load', () => load(1));
})();

// Order links preselect the matching item in the form
document.querySelectorAll('[data-order]').forEach(link => {
  link.addEventListener('click', () => {
    const option = document.querySelector(`input[name="product"][value="${link.dataset.order}"]`);
    if (option) option.checked = true;
  });
});

// Order dates cannot be in the past
(function () {
  const date = document.getElementById('date');
  if (!date) return;
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  date.min = now.toISOString().slice(0, 10);
})();

// Show the phone order bar only while the hero button and the order form are off screen
(function () {
  const bar = document.getElementById('orderBar');
  if (!bar) return;
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    bar.classList.toggle('is-hidden', visible.size > 0);
  });
  document.querySelectorAll('.hero-actions, #contact, .cta .btn-primary').forEach(el => observer.observe(el));
})();
