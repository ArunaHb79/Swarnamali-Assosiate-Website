/* ══════════════════════════════════════════════════════════════
   SWARNAMALI ASSOSIATE — script.js
   Security hardened | Bootstrap 5 | Particle canvas
   ══════════════════════════════════════════════════════════════ */

'use strict';

/* ── SECURITY: output-encode text before injecting into DOM ──── */
function escHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(String(str)));
  return d.innerHTML;
}

/* ── HELPERS ─────────────────────────────────────────────────── */
function isInitiallyVisible(el) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * 0.95 && r.bottom > 0;
}

/* ── SCROLL REVEAL ───────────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => {
  if (isInitiallyVisible(el)) {
    el.classList.add('is-visible');
  } else {
    revealObserver.observe(el);
  }
});

/* ── NAVBAR SCROLL STATE ─────────────────────────────────────── */
const navbar = document.getElementById('mainNavbar');
function updateNavbar() {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

/* ── ACTIVE NAV LINK ─────────────────────────────────────────── */
const navLinks = document.querySelectorAll('.sa-navbar .nav-link[href^="#"]');
const sections = [];
navLinks.forEach(link => {
  const id = link.getAttribute('href').slice(1);
  const el = document.getElementById(id);
  if (el) sections.push({ el, link });
});
const activeLinkObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const found = sections.find(s => s.el === entry.target);
    if (found) found.link.classList.toggle('active', entry.isIntersecting);
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(({ el }) => activeLinkObserver.observe(el));

/* ── BACK TO TOP ─────────────────────────────────────────────── */
const backTopBtn = document.getElementById('backToTop');
if (backTopBtn) {
  window.addEventListener('scroll', () => {
    backTopBtn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  backTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── COUNTER ANIMATION ───────────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1600;
  const start = performance.now();
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.sa-counter').forEach(el => counterObserver.observe(el));

/* ── PARTICLE CANVAS ─────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.style.display = 'none';
    return;
  }
  const ctx = canvas.getContext('2d');
  let W, H, particles;
  const COUNT = Math.min(60, Math.floor(window.innerWidth / 20));

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticles() {
    particles = Array.from({ length: COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.3,
      dx: (Math.random() - 0.5) * 0.35,
      dy: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.4 + 0.15
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,169,110,${p.alpha})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });
    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(200,169,110,${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  const ro = new ResizeObserver(() => { resize(); createParticles(); });
  ro.observe(canvas.parentElement);
})();

/* ── SECURITY: safe JSON loader with size guard ──────────────── */
async function loadJson(path) {
  // Only allow relative paths under data/
  if (!/^data\/[a-z0-9_-]+\.json$/i.test(path)) {
    throw new Error('Disallowed path: ' + path);
  }
  const res = await fetch(path, { credentials: 'same-origin' });
  if (!res.ok) throw new Error('HTTP ' + res.status + ' loading ' + path);
  const text = await res.text();
  if (text.length > 100_000) throw new Error('Response too large for ' + path);
  return JSON.parse(text);
}

/* ── CARD BUILDERS (DOM-safe, no innerHTML with user data) ────── */
function createProjectCard(project, index) {
  const article = document.createElement('div');
  article.className = 'col-md-6 col-lg-' + (index === 0 ? '7' : '5');

  const card = document.createElement('article');
  card.className = 'sa-project-card reveal' + (index === 0 ? ' featured' : '');
  card.style.transitionDelay = (index * 0.12) + 's';

  const img = document.createElement('img');
  img.src = project.image;
  img.alt = project.imageAlt || '';
  img.loading = 'lazy';
  img.decoding = 'async';

  const info = document.createElement('div');
  info.className = 'sa-project-info';

  const tag = document.createElement('span');
  tag.className = 'sa-project-tag';
  tag.textContent = project.category + ' \u00b7 ' + project.location;

  const title = document.createElement('h3');
  title.textContent = project.title;

  const summary = document.createElement('p');
  summary.textContent = project.summary;

  info.append(tag, title, summary);
  card.append(img, info);
  article.appendChild(card);
  revealObserver.observe(card);
  return article;
}

function createGalleryCard(item, index) {
  const col = document.createElement('div');
  col.className = 'col-md-6 col-lg-4';

  const figure = document.createElement('figure');
  figure.className = 'sa-gallery-card reveal';
  figure.style.transitionDelay = (index * 0.10) + 's';

  const img = document.createElement('img');
  img.src = item.image;
  img.alt = item.imageAlt || '';
  img.loading = 'lazy';
  img.decoding = 'async';

  const caption = document.createElement('figcaption');
  const stage = document.createElement('span');
  stage.className = 'sa-gallery-stage';
  stage.textContent = item.stage;
  const h3 = document.createElement('h3');
  h3.textContent = item.title;

  caption.append(stage, h3);
  figure.append(img, caption);
  col.appendChild(figure);
  revealObserver.observe(figure);
  return col;
}

function createTestimonialCard(item, isActive) {
  const div = document.createElement('div');
  div.className = 'sa-testimonial-card' + (isActive ? ' active' : '');

  const quote = document.createElement('p');
  quote.className = 'sa-testimonial-quote';
  quote.textContent = item.quote;

  const author = document.createElement('div');
  author.className = 'sa-testimonial-author';
  const strong = document.createElement('strong');
  strong.textContent = item.name;
  const meta = document.createElement('p');
  meta.textContent = item.company + ' \u00b7 ' + item.projectType;

  author.append(strong, meta);
  div.append(quote, author);
  return div;
}

/* ── DYNAMIC CONTENT ─────────────────────────────────────────── */
async function renderDynamicContent() {
  try {
    const [projects, testimonials, gallery] = await Promise.all([
      loadJson('data/projects.json'),
      loadJson('data/testimonials.json'),
      loadJson('data/gallery.json')
    ]);

    const pg = document.getElementById('projectGrid');
    if (pg) {
      pg.innerHTML = '';
      projects.forEach((p, i) => pg.appendChild(createProjectCard(p, i)));
    }

    const gg = document.getElementById('galleryGrid');
    if (gg) {
      gg.innerHTML = '';
      gallery.forEach((g, i) => gg.appendChild(createGalleryCard(g, i)));
    }

    const track = document.getElementById('testimonialTrack');
    const dotsEl = document.getElementById('testimonialDots');
    if (track && dotsEl) {
      track.innerHTML = '';
      dotsEl.innerHTML = '';
      testimonials.forEach((t, i) => {
        track.appendChild(createTestimonialCard(t, i === 0));
        const dot = document.createElement('button');
        dot.className = 'sa-testimonial-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Testimonial ' + (i + 1));
        dot.setAttribute('type', 'button');
        dotsEl.appendChild(dot);
      });

      let current = 0;
      function showTestimonial(idx) {
        track.querySelectorAll('.sa-testimonial-card').forEach((c, i) =>
          c.classList.toggle('active', i === idx));
        dotsEl.querySelectorAll('.sa-testimonial-dot').forEach((d, i) =>
          d.classList.toggle('active', i === idx));
        current = idx;
      }
      dotsEl.querySelectorAll('.sa-testimonial-dot').forEach((d, i) =>
        d.addEventListener('click', () => showTestimonial(i)));

      let autoSlide = setInterval(() => {
        showTestimonial((current + 1) % testimonials.length);
      }, 5000);
      // Pause on hover, resume on leave
      [track, dotsEl].forEach(el => {
        el.addEventListener('mouseenter', () => clearInterval(autoSlide));
        el.addEventListener('mouseleave', () => {
          clearInterval(autoSlide);
          autoSlide = setInterval(() => {
            showTestimonial((current + 1) % testimonials.length);
          }, 5000);
        });
      });
    }

  } catch (err) {
    console.warn('Dynamic content unavailable:', err.message);
    const pg = document.getElementById('projectGrid');
    if (pg) {
      const p = document.createElement('p');
      p.style.cssText = 'color:var(--sa-muted);padding:1rem 0';
      p.textContent = 'Project data could not be loaded.';
      pg.appendChild(p);
    }
  }
}

renderDynamicContent();

/* ── CONTACT FORM — security hardened ───────────────────────── */
const form      = document.getElementById('contactForm');
const formNote  = document.getElementById('formNote');
const sendBtn   = document.getElementById('sendBtn');

// Rate-limit: max 3 submissions per 10 min
const RATE_KEY  = 'sa_form_ts';
const RATE_MAX  = 3;
const RATE_WIN  = 10 * 60 * 1000;

function getRateState() {
  try {
    return JSON.parse(sessionStorage.getItem(RATE_KEY) || '[]');
  } catch { return []; }
}
function recordSubmit() {
  const now = Date.now();
  const timestamps = getRateState().filter(t => now - t < RATE_WIN);
  timestamps.push(now);
  sessionStorage.setItem(RATE_KEY, JSON.stringify(timestamps));
}
function isRateLimited() {
  const now = Date.now();
  return getRateState().filter(t => now - t < RATE_WIN).length >= RATE_MAX;
}

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Honeypot check — bots fill the hidden field
    const hp = form.querySelector('#_hp');
    if (hp && hp.value.trim() !== '') {
      // Silently reject bot without feedback
      return;
    }

    // Rate limit check
    if (isRateLimited()) {
      formNote.textContent = 'You have reached the submission limit. Please try again in a few minutes.';
      formNote.className = 'sa-form-feedback error';
      return;
    }

    // Bootstrap 5 validation
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
      formNote.textContent = 'Please complete the required fields and review highlighted inputs.';
      formNote.className = 'sa-form-feedback error';
      return;
    }

    // Extra: email format guard
    const emailVal = form.querySelector('#email').value.trim();
    const emailRe = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
    if (!emailRe.test(emailVal)) {
      formNote.textContent = 'Please enter a valid email address to receive our response.';
      formNote.className = 'sa-form-feedback error';
      return;
    }

    // Extra: message length guard
    const msgVal = form.querySelector('#message').value.trim();
    if (msgVal.length < 10) {
      formNote.textContent = 'Please provide a short project brief (minimum 10 characters).';
      formNote.className = 'sa-form-feedback error';
      return;
    }

    // Success path
    recordSubmit();
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending…';

    // Simulate async send (replace with actual fetch in production)
    setTimeout(() => {
      formNote.textContent = 'Thank you. Your enquiry has been received. We will respond within one business day.';
      formNote.className = 'sa-form-feedback success';
      form.reset();
      form.classList.remove('was-validated');
      sendBtn.disabled = false;
      sendBtn.innerHTML = '<i class="bi bi-send me-2"></i>Send Enquiry';
    }, 1200);
  });
}
