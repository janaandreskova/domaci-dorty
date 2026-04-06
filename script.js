/* =====================================================================
   DOMÁCÍ DORTY OD JULES — script.js
   ===================================================================== */

'use strict';

/* ── Navigation ──────────────────────────────────────────────────── */
const header    = document.getElementById('header');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

// Sticky + frosted on scroll
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Hamburger toggle
hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});

// Close mobile menu on link click
document.querySelectorAll('.ml').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  });
});

// Active nav link highlighting
const sections  = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a, .ml');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const id = e.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => sectionObserver.observe(s));

/* ── Smooth scroll (polyfill for older Safari) ───────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = header.offsetHeight;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── Scroll-reveal animations ────────────────────────────────────── */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── Subtle hero parallax ────────────────────────────────────────── */
const heroContent = document.querySelector('.hero-content');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (heroContent && y < window.innerHeight) {
    heroContent.style.transform = `translateY(${y * 0.28}px)`;
    heroContent.style.opacity   = Math.max(0, 1 - y / 550);
  }
}, { passive: true });

/* ── Cake card → pre-select in form ─────────────────────────────── */
document.querySelectorAll('.btn-ghost[data-cake]').forEach(btn => {
  btn.addEventListener('click', () => {
    const val    = btn.dataset.cake;
    const select = document.getElementById('dort');
    if (select && val) select.value = val;
  });
});

/* ── Date input: enforce 5-day minimum ──────────────────────────── */
const dateInput = document.getElementById('datum');
if (dateInput) {
  const min = new Date();
  min.setDate(min.getDate() + 5);
  dateInput.min = min.toISOString().split('T')[0];
}

/* ── Order form validation & submission ─────────────────────────── */
const form    = document.getElementById('orderForm');
const formOk  = document.getElementById('formOk');

if (form) {
  // Real-time error clearing
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.closest('.fg')?.classList.remove('error');
    });
    field.addEventListener('change', () => {
      field.closest('.fg')?.classList.remove('error');
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    // Validate required fields
    form.querySelectorAll('[required]').forEach(field => {
      const group = field.closest('.fg');
      if (!group) return;

      let ok = true;
      if (field.type === 'checkbox') {
        ok = field.checked;
      } else if (field.type === 'email') {
        ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
      } else {
        ok = field.value.trim().length > 0;
      }

      group.classList.toggle('error', !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      // Scroll to first error
      const firstErr = form.querySelector('.fg.error');
      if (firstErr) {
        const top = firstErr.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
      return;
    }

    // Simulate async submission
    const submitBtn = form.querySelector('.btn-submit');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Odesílám…';

    setTimeout(() => {
      submitBtn.style.display = 'none';
      formOk.classList.add('show');
      form.reset();
      // Set date min again after reset
      if (dateInput) dateInput.min = dateInput.min; // keep min
      formOk.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1600);
  });
}

/* ── Gallery lightbox (simple) ───────────────────────────────────── */
function buildLightbox() {
  const lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-content">
      <div class="lb-art"></div>
      <p class="lb-caption"></p>
      <button class="lb-close" aria-label="Zavřít">&times;</button>
    </div>`;

  const style = document.createElement('style');
  style.textContent = `
    #lightbox {
      position: fixed; inset: 0; z-index: 999;
      display: flex; align-items: center; justify-content: center;
      animation: lbIn .25s ease both;
    }
    @keyframes lbIn { from { opacity:0 } to { opacity:1 } }
    .lb-backdrop {
      position: absolute; inset: 0;
      background: rgba(42,24,16,.88);
      backdrop-filter: blur(8px);
      cursor: zoom-out;
    }
    .lb-content {
      position: relative; z-index: 1;
      display: flex; flex-direction: column; align-items: center; gap: 1rem;
      padding: 1rem;
    }
    .lb-art {
      width: min(480px, 90vw);
      height: min(380px, 60vh);
      border-radius: 16px;
      box-shadow: 0 24px 80px rgba(0,0,0,.5);
      transition: all .3s ease;
    }
    .lb-caption {
      color: rgba(255,255,255,.8);
      font-size: .9rem;
      font-weight: 600;
      letter-spacing: .06em;
    }
    .lb-close {
      position: fixed;
      top: 1.25rem; right: 1.5rem;
      font-size: 2rem;
      color: rgba(255,255,255,.7);
      background: none; border: none;
      cursor: pointer; line-height: 1;
      transition: color .2s, transform .2s;
    }
    .lb-close:hover { color: #fff; transform: scale(1.15); }
  `;

  document.head.appendChild(style);
  document.body.appendChild(lb);

  const close = () => {
    lb.style.animation = 'lbIn .2s ease reverse both';
    setTimeout(() => lb.remove(), 200);
  };

  lb.querySelector('.lb-backdrop').addEventListener('click', close);
  lb.querySelector('.lb-close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }, { once: true });

  return lb;
}

document.querySelectorAll('.gi').forEach(item => {
  item.addEventListener('click', () => {
    const lb      = buildLightbox();
    const lbArt   = lb.querySelector('.lb-art');
    const lbCap   = lb.querySelector('.lb-caption');
    const label   = item.querySelector('.gi-lbl span')?.textContent || '';

    // Mirror the item's gradient in the lightbox
    lbArt.style.background = getComputedStyle(item).background;

    const emoji = item.dataset.icon || '🎂';
    lbArt.style.display = 'flex';
    lbArt.style.alignItems = 'center';
    lbArt.style.justifyContent = 'center';
    lbArt.style.fontSize = '6rem';
    lbArt.textContent = emoji;

    lbCap.textContent = label;
  });
});

/* ── Tiny counter animation for stats ───────────────────────────── */
function animateCounter(el, target, suffix) {
  const duration = 1400;
  const start    = performance.now();
  const isNum    = /^\d+/.test(target);

  if (!isNum) return; // skip non-numeric like ♡

  const end = parseInt(target);

  const tick = now => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.floor(eased * end);
    el.textContent = current + (suffix || '');
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  requestAnimationFrame(tick);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.currentTarget.querySelectorAll('.sn').forEach(el => {
        const raw  = el.textContent.trim();
        const num  = raw.replace(/\D/g, '');
        const suf  = raw.replace(/\d/g, '');
        if (num) animateCounter(el, raw, suf);
      });
      statsObserver.unobserve(e.currentTarget);
    }
  });
}, { threshold: 0.6 });

const statsRow = document.querySelector('.stats-row');
if (statsRow) statsObserver.observe(statsRow);
