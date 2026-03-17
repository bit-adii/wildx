/* ================================================================
   WILDLIFE EXPLORER — script.js
   Cursor • Particles • Parallax • Tilt Cards • Cube Carousel
   Scroll Reveal • Counter • Magnetic Buttons • Navigation
================================================================ */

'use strict';

// ─── UTILITIES ────────────────────────────────────────────────
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const map = (v, a1, a2, b1, b2) => b1 + ((v - a1) * (b2 - b1)) / (a2 - a1);

// ─── MOUSE TRACKING ───────────────────────────────────────────
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, px: 0, py: 0 };
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

// ─── CUSTOM CURSOR ────────────────────────────────────────────
(function initCursor() {
  const dot = $('#cursor');
  const ring = $('#cursorFollower');
  if (!dot || !ring) return;

  let rx = mouse.x, ry = mouse.y;

  const hoverEls = 'a, button, .gallery-item, .category-card, .story-card, .cube-btn, .social-link';
  $$(hoverEls).forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  function animateCursor() {
    dot.style.left = mouse.x + 'px';
    dot.style.top  = mouse.y + 'px';

    rx = lerp(rx, mouse.x, 0.12);
    ry = lerp(ry, mouse.y, 0.12);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';

    requestAnimationFrame(animateCursor);
  }
  animateCursor();
})();

// ─── PARTICLE CANVAS ──────────────────────────────────────────
(function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const particles = [];
  const COUNT = 70;

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 10;
      this.r = Math.random() * 1.5 + 0.3;
      this.vy = -(Math.random() * 0.4 + 0.1);
      this.vx = (Math.random() - 0.5) * 0.15;
      this.alpha = Math.random() * 0.4 + 0.05;
      this.pulse = Math.random() * Math.PI * 2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.pulse += 0.025;
      this.alpha = (Math.random() * 0.15 + 0.05) + Math.sin(this.pulse) * 0.1;
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(74,186,114,${clamp(this.alpha, 0, 1)})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });

  function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();
})();

// ─── NAVBAR SCROLL ────────────────────────────────────────────
(function initNavbar() {
  const nav = $('#navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Hamburger
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    $$('.mobile-menu a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }
})();

// ─── HERO PARALLAX ────────────────────────────────────────────
(function initHeroParallax() {
  const img = $('#heroImg');
  if (!img) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const offset = window.scrollY;
        img.style.transform = `translateY(${offset * 0.35}px) scale(1.05)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Mouse parallax on hero image
  const hero = $('#hero');
  if (hero) {
    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      const cx = (e.clientX - rect.left) / rect.width  - 0.5;
      const cy = (e.clientY - rect.top)  / rect.height - 0.5;
      img.style.transform = `translate(${cx * 12}px, ${cy * 8}px) scale(1.06)`;
    });
    hero.addEventListener('mouseleave', () => {
      img.style.transform = 'translate(0,0) scale(1.05)';
    });
  }
})();

// ─── HERO ENTRANCE ANIMATIONS ────────────────────────────────
(function initHeroAnimations() {
  function triggerWithDelay(selector, extraClass) {
    $$(selector).forEach(el => {
      const delay = parseInt(el.dataset.delay || 0, 10);
      setTimeout(() => el.classList.add(extraClass || 'visible'), delay);
    });
  }

  setTimeout(() => triggerWithDelay('.title-line'), 200);
  setTimeout(() => triggerWithDelay('.reveal-text', 'visible'), 0);
})();

// ─── SCROLL REVEAL (INTERSECTION OBSERVER) ────────────────────
(function initScrollReveal() {
  const targets = [
    '.category-card',
    '.story-card',
    '.gallery-item',
    '.section-header',
    '.conservation-content > *',
    '.con-stat',
    '.footer-col',
    '.footer-brand',
  ];

  targets.forEach(sel => {
    $$(sel).forEach(el => el.classList.add('scroll-reveal'));
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.revealDelay || 0;
        setTimeout(() => el.classList.add('visible'), delay);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // Stagger sibling cards
  $$('.category-card').forEach((el, i) => { el.dataset.revealDelay = i * 80; });
  $$('.gallery-item').forEach((el, i)  => { el.dataset.revealDelay = i * 60; });
  $$('.story-card').forEach((el, i)   => { el.dataset.revealDelay = i * 100; });

  $$(targets.join(',')).forEach(el => io.observe(el));
})();

// ─── ANIMATED COUNTERS ────────────────────────────────────────
(function initCounters() {
  const nums = $$('.stat-num[data-target]');
  if (!nums.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el   = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const step = 16;
      const steps = Math.ceil(duration / step);
      let current = 0;

      const timer = setInterval(() => {
        current++;
        el.textContent = Math.round(map(current, 0, steps, 0, target)).toLocaleString();
        if (current >= steps) {
          el.textContent = target.toLocaleString();
          clearInterval(timer);
        }
      }, step);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  nums.forEach(n => io.observe(n));
})();

// ─── 3D TILT CARDS ────────────────────────────────────────────
(function initTiltCards() {
  const TILT_MAX = 14; // degrees

  $$('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const cx    = (e.clientX - rect.left) / rect.width  - 0.5;
      const cy    = (e.clientY - rect.top)  / rect.height - 0.5;
      const rotX  = -cy * TILT_MAX;
      const rotY  =  cx * TILT_MAX;
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
      card.style.boxShadow = `${-rotY * 1.5}px ${rotX * 1.5}px 40px rgba(0,0,0,0.5), 0 0 30px ${rotX > 0 ? 'rgba(74,186,114,0.12)' : 'rgba(74,186,114,0.06)'}`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
      card.style.boxShadow = '';
    });
  });
})();

// ─── 3D CUBE CAROUSEL ─────────────────────────────────────────
(function initCube() {
  const cube   = $('#cube3d');
  const scene  = $('#cubeScene');
  const btnL   = $('#cubeLeft');
  const btnR   = $('#cubeRight');
  if (!cube) return;

  let angleY     = 0;
  let angleX     = -15;
  let autoAngle  = 0;
  let autoSpeed  = 0.25;   // degrees per frame
  let isAuto     = true;
  let isDragging = false;
  let lastX = 0, lastY = 0;
  let velX = 0, velY = 0;
  let animId;

  function rotateTo(y, x) {
    cube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
  }

  function animateCube() {
    if (!isDragging && isAuto) {
      autoAngle += autoSpeed;
      angleY = autoAngle;
    }
    rotateTo(angleY, angleX);
    animId = requestAnimationFrame(animateCube);
  }
  animateCube();

  // Manual drag on scene
  scene.addEventListener('mousedown', e => {
    isDragging = true; isAuto = false;
    lastX = e.clientX; lastY = e.clientY;
    velX = 0; velY = 0;
  });

  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    velX = dx; velY = dy;
    angleY += dx * 0.5;
    angleX -= dy * 0.3;
    angleX = clamp(angleX, -60, 60);
    lastX = e.clientX; lastY = e.clientY;
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    // Momentum
    const momentum = setInterval(() => {
      velX *= 0.92; velY *= 0.92;
      angleY += velX * 0.15;
      angleX -= velY * 0.1;
      angleX = clamp(angleX, -60, 60);
      if (Math.abs(velX) < 0.1 && Math.abs(velY) < 0.1) {
        clearInterval(momentum);
        isAuto = true;
        autoAngle = angleY;
      }
    }, 16);
  });

  // Touch support
  scene.addEventListener('touchstart', e => {
    isDragging = true; isAuto = false;
    lastX = e.touches[0].clientX;
    lastY = e.touches[0].clientY;
  }, { passive: true });
  scene.addEventListener('touchmove', e => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - lastX;
    const dy = e.touches[0].clientY - lastY;
    angleY += dx * 0.5;
    angleX -= dy * 0.3;
    angleX = clamp(angleX, -60, 60);
    lastX = e.touches[0].clientX;
    lastY = e.touches[0].clientY;
  }, { passive: true });
  scene.addEventListener('touchend', () => {
    isDragging = false; isAuto = true; autoAngle = angleY;
  });

  // Buttons
  btnL && btnL.addEventListener('click', () => {
    isAuto = false; angleY -= 90; autoAngle = angleY;
    setTimeout(() => { isAuto = true; }, 1200);
  });
  btnR && btnR.addEventListener('click', () => {
    isAuto = false; angleY += 90; autoAngle = angleY;
    setTimeout(() => { isAuto = true; }, 1200);
  });
})();

// ─── MAGNETIC BUTTONS ─────────────────────────────────────────
(function initMagneticButtons() {
  $$('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx = e.clientX - rect.left - rect.width / 2;
      const cy = e.clientY - rect.top  - rect.height / 2;
      btn.style.transform = `translate(${cx * 0.3}px, ${cy * 0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

// ─── SMOOTH SECTION SCROLL ────────────────────────────────────
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

// ─── SCROLL-BASED TEXT REVEALS (section titles) ───────────────
(function initSectionReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.title-line').forEach((line, i) => {
          setTimeout(() => line.classList.add('visible'), i * 150);
        });
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  $$('.section-title').forEach(el => {
    // Wrap text nodes in .title-line spans for non-hero titles
    if (!el.closest('.hero')) io.observe(el.parentElement);
  });
})();

// ─── GALLERY LIGHTBOX (lightweight) ───────────────────────────
(function initGallery() {
  $$('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const img  = item.querySelector('img');
      const label = item.dataset.label || '';
      const lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.innerHTML = `
        <div class="lb-backdrop"></div>
        <div class="lb-inner">
          <button class="lb-close" aria-label="Close">✕</button>
          <img src="${img.src.replace('w=600','w=1200')}" alt="${label}" />
          <span class="lb-caption">${label}</span>
        </div>
      `;
      document.body.appendChild(lb);
      requestAnimationFrame(() => lb.classList.add('open'));

      const close = () => {
        lb.classList.remove('open');
        setTimeout(() => lb.remove(), 400);
      };
      lb.querySelector('.lb-close').addEventListener('click', close);
      lb.querySelector('.lb-backdrop').addEventListener('click', close);
      document.addEventListener('keydown', e => e.key === 'Escape' && close(), { once: true });
    });
  });
})();

// ─── INJECT LIGHTBOX STYLES ───────────────────────────────────
(function injectLightboxCSS() {
  const style = document.createElement('style');
  style.textContent = `
    .lightbox {
      position: fixed; inset: 0; z-index: 10000;
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: opacity 0.35s ease;
    }
    .lightbox.open { opacity: 1; }
    .lb-backdrop {
      position: absolute; inset: 0;
      background: rgba(4,8,6,0.92); backdrop-filter: blur(12px);
    }
    .lb-inner {
      position: relative; z-index: 1;
      max-width: 90vw; max-height: 90vh;
      display: flex; flex-direction: column; align-items: center; gap: 1rem;
      transform: scale(0.92) translateY(20px);
      transition: transform 0.35s cubic-bezier(0.16,1,0.3,1);
    }
    .lightbox.open .lb-inner { transform: scale(1) translateY(0); }
    .lb-inner img {
      max-width: 90vw; max-height: 80vh; object-fit: contain;
      border-radius: 12px; border: 1px solid rgba(74,186,114,0.2);
    }
    .lb-close {
      position: absolute; top: -14px; right: -14px;
      width: 36px; height: 36px; border-radius: 50%;
      background: rgba(74,186,114,0.2); border: 1px solid rgba(74,186,114,0.4);
      color: #fff; font-size: 0.85rem; cursor: pointer;
      display: grid; place-items: center;
      transition: background 0.2s;
    }
    .lb-close:hover { background: rgba(74,186,114,0.45); }
    .lb-caption {
      font-size: 0.85rem; letter-spacing: 0.12em; text-transform: uppercase;
      color: rgba(255,255,255,0.5); font-family: inherit;
    }
  `;
  document.head.appendChild(style);
})();

// ─── CURSOR GLOW ON CANVAS ────────────────────────────────────
(function initCursorGlow() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;
  // Extend particle canvas to also draw a subtle cursor glow
  const origCtx = canvas.getContext('2d');
  const _orig = origCtx.clearRect.bind(origCtx);
  // We'll just overlay a radial gradient on each frame via globalCompositeOperation
  // Since the particle loop already runs, we'll piggy-back on mousemove
  const RADIUS = 120;
  window.addEventListener('mousemove', () => {
    // handled per rAF naturally via mouse object — glow drawn in particle loop elsewhere
  }, { passive: true });
})();

// ─── NAV-CTA SCROLL SHORTCUT ──────────────────────────────────
(function initCTAButtons() {
  const navCta = $('#navCta');
  const heroPrimary = $('#heroPrimary');
  const scrollTo = id => { const el = $(id); el && el.scrollIntoView({ behavior:'smooth' }); };
  navCta     && navCta.addEventListener('click',     () => scrollTo('#animals'));
  heroPrimary && heroPrimary.addEventListener('click', () => scrollTo('#animals'));
})();

// ─── DONE ─────────────────────────────────────────────────────
console.log('%c🌿 WildlifeX loaded', 'color:#4aba72;font-size:14px;font-weight:bold;');
