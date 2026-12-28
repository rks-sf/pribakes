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
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = lessMotion.matches;

  function load(index) {
    const img = slides[(index + slides.length) % slides.length].querySelector('img');
    if (!img.dataset.src) return;
    img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
  }

  // Fetch the photos in view, and the next one to come into view
  function loadNearby() {
    for (let step = -2; step <= 3; step++) load(current + step);
  }

  // Stand each photo in the 3D row by its shortest distance from the front one
  function place() {
    load(current);
    slides.forEach((slide, i) => {
      let offset = (i - current + slides.length) % slides.length;
      if (offset > slides.length / 2) offset -= slides.length;
      const distance = Math.abs(offset);
      slide.style.setProperty('--offset', offset);
      slide.style.setProperty('--distance', distance);
      slide.classList.toggle('is-active', offset === 0);
      slide.classList.toggle('is-near', distance === 1 || distance === 2);
      slide.setAttribute('aria-hidden', String(offset !== 0));
    });
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    place();
    if (document.readyState === 'complete') loadNearby();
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
  // Photos at the side come to the front when clicked
  slides.forEach((slide, i) => slide.addEventListener('click', () => { if (i !== current) show(i); }));

  // The row leans toward the mouse and light moves across the front photo
  carousel.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || lessMotion.matches) return;
    const box = carousel.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    list.style.setProperty('--tilt-y', `${(x - 0.5) * 22}deg`);
    list.style.setProperty('--tilt-x', `${(0.5 - y) * 14}deg`);
    list.style.setProperty('--shine-x', `${x * 100}%`);
    list.style.setProperty('--shine-y', `${y * 100}%`);
    list.style.setProperty('--shine', 1);
  });
  carousel.addEventListener('pointerleave', () => {
    ['--tilt-x', '--tilt-y', '--shine'].forEach(name => list.style.removeProperty(name));
  });

  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => setTimeout(schedule));
  document.addEventListener('visibilitychange', schedule);

  let startX = 0;
  carousel.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const distance = startX - e.changedTouches[0].clientX;
    if (Math.abs(distance) > 40) show(current + (distance > 0 ? 1 : -1));
  });

  place();
  setPaused(paused);
  // Fetch the other photos once the page itself has finished loading
  window.addEventListener('load', loadNearby);
})();

// Order form
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const date = form.elements.date;
  const items = form.elements.items;
  const photo = form.elements.photo;
  const dateNote = document.getElementById('date-note');
  const photoNote = document.getElementById('photo-note');
  const sizeGroup = document.getElementById('sizeGroup');
  const submit = form.querySelector('[type="submit"]');
  const submitLabel = submit.textContent;

  function localDate(daysAhead) {
    const day = new Date();
    day.setDate(day.getDate() + daysAhead);
    day.setMinutes(day.getMinutes() - day.getTimezoneOffset());
    return day.toISOString().slice(0, 10);
  }

  // Sizes and the 2 week notice apply to celebration cakes only
  function update() {
    const isCake = form.elements.product.value === 'Celebration cake';
    sizeGroup.hidden = !isCake;
    form.elements.size.disabled = !isCake;
    const tooSoon = isCake && date.value && date.value < localDate(14);
    dateNote.textContent = tooSoon ? 'This is less than 2 weeks away. Call 605-553-2562 to check before you send.' : '';
  }

  // Gallery links bring the chosen design with them
  const params = new URLSearchParams(location.search);
  const like = params.get('like');
  if (like) {
    items.value = `I would like something like "${like.slice(0, 60)}" from the gallery. `;
    const option = [...form.elements.product].find(input => input.value === params.get('item'));
    if (option) option.checked = true;
  }

  // Order links preselect the matching item
  document.querySelectorAll('[data-order]').forEach(link => {
    link.addEventListener('click', () => {
      const option = [...form.elements.product].find(input => input.value === link.dataset.order);
      if (option) option.checked = true;
      update();
    });
  });

  date.min = localDate(0);
  form.addEventListener('change', update);
  window.addEventListener('pageshow', () => {
    submit.disabled = false;
    submit.textContent = submitLabel;
    update();
  });
  update();

  // Netlify accepts 8 MB per request, so phone photos are made smaller first
  const MAX_BYTES = 7 * 1024 * 1024;
  let shrinking = null;

  async function shrink(file) {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return;
    const files = new DataTransfer();
    files.items.add(new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
    photo.files = files.files;
  }

  photo.addEventListener('change', () => {
    photoNote.textContent = '';
    const file = photo.files[0];
    if (!file) return;
    shrinking = shrink(file).catch(() => {}).then(() => {
      if (photo.files[0] && photo.files[0].size > MAX_BYTES) {
        photo.value = '';
        photoNote.textContent = 'That photo is too large to send. Choose one under 7 MB, or share it with Pri on Instagram.';
      }
    });
  });

  // Error messages next to each field, in place of the browser's pop-ups
  const messages = {
    items: 'Tell Pri a little about the flavors, theme or colors.',
    name: 'Enter your name.',
    email: 'Enter an email address, like name@example.com, so Pri can reply.',
    date: 'Choose a date from today onwards.',
    guests: 'Enter the number of guests as a whole number.'
  };
  form.noValidate = true;

  function check(field) {
    const valid = field.validity.valid;
    const id = field.id + '-error';
    const others = (field.getAttribute('aria-describedby') || '').split(' ').filter(part => part && part !== id);
    let error = document.getElementById(id);
    if (!valid && !error) {
      error = document.createElement('p');
      error.id = id;
      error.className = 'field-error';
      field.after(error);
    }
    if (valid && error) error.remove();
    if (!valid) {
      error.textContent = messages[field.name];
      others.push(id);
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
    if (others.length) field.setAttribute('aria-describedby', others.join(' '));
    else field.removeAttribute('aria-describedby');
    return valid;
  }

  const fields = Object.keys(messages).map(name => form.elements[name]);
  fields.forEach(field => field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) check(field);
  }));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const invalid = fields.filter(field => !check(field));
    if (invalid.length) {
      invalid.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)[0].focus();
      return;
    }
    submit.disabled = true;
    submit.textContent = 'Sending your request';
    await shrinking;
    form.submit();
  });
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
  document.querySelectorAll('.hero-actions .btn-primary, #contact, .cta .btn-primary').forEach(el => observer.observe(el));
})();
