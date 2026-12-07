/* ============================================================
   FEILI · Scrollytelling layer
   Intersection Observer + header state + subtle depth cues.
   ============================================================ */
(() => {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Asegura que todo quede visible si el usuario prefiere menos movimiento
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
      .forEach(el => el.classList.add('is-visible'));
    return;
  }

  const header = document.querySelector('.site-header');
  const root = document.documentElement;

  /* --- Header compacto al hacer scroll --- */
  function updateHeader() {
    if (!header) return;
    const y = window.scrollY || 0;
    header.classList.toggle('is-scrolled', y > 24);
  }

  /* --- Reveals con Intersection Observer --- */
  const revealOptions = {
    root: null,
    rootMargin: '0px 0px -4% 0px',
    threshold: 0.05
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Una vez revelado, dejamos de observarlo (mejor rendimiento)
        revealObserver.unobserve(entry.target);
      }
    });
  }, revealOptions);

  function initReveals() {
    const candidates = document.querySelectorAll(
      '.reveal, .reveal-left, .reveal-right, .reveal-scale'
    );
    candidates.forEach(el => {
      // Si ya está en viewport al cargar, revelar de inmediato
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05 && rect.bottom > -80) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  /* --- Marcar automáticamente secciones clave si no tienen clase --- */
  function autoMarkSections() {
    const map = [
      { sel: '.sector-editorial .sector-intro', cls: 'reveal' },
      { sel: '.sector-editorial .visor-sector', cls: 'reveal-scale' },
      { sel: '.guia-area .guia-intro', cls: 'reveal-left' },
      { sel: '.guia-area .hoja-guia', cls: 'reveal-right' },
      { sel: '.vias .vias-cab', cls: 'reveal' },
      { sel: '.vias-grid > article', cls: 'reveal' },
      { sel: '.casework .case-intro', cls: 'reveal' },
      { sel: '.cta-band .cta-inner > div', cls: 'reveal' },
      { sel: '.cta-band .button', cls: 'reveal reveal-delay-2' }
    ];

    map.forEach(({ sel, cls }) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        if (!el.classList.contains('reveal') &&
            !el.classList.contains('reveal-left') &&
            !el.classList.contains('reveal-right') &&
            !el.classList.contains('reveal-scale')) {
          el.classList.add(...cls.split(' '));
          // Stagger en grillas
          if (sel.includes('article') || sel.includes('button')) {
            el.classList.add(`reveal-delay-${Math.min(i + 1, 4)}`);
          }
        }
      });
    });
  }

  /* --- Arranque --- */
  function boot() {
    autoMarkSections();
    initReveals();
    updateHeader();

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateHeader();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
