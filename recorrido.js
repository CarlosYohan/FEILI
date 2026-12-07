/* Portada FEILI. El scroll sigue a cargo del navegador. Se leen las dimensiones
   al cambiar el diseño y se agrupan los cambios visuales en un solo fotograma. */
(() => {
  'use strict';

  const casework = document.querySelector('.casework');
  if (!casework) return;
  const steps = [...casework.querySelectorAll('.case-step')];
  const nav = casework.querySelector('.case-nav');
  const links = [...nav.querySelectorAll('a')];
  const deck = casework.querySelector('.case-window');
  const consolePanel = casework.querySelector('.case-console');
  const sheets = steps.map(step => step.querySelector('.case-sheet').cloneNode(true));
  deck.append(...sheets);

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.portada');
  const readingLine = document.querySelector('.reading-line');
  const compact = matchMedia('(max-width:849px)');
  const useStage = matchMedia('(min-width:850px) and (min-height:621px), (min-width:330px) and (max-width:849px) and (min-height:650px)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = t => t * t * (3 - 2 * t);
  let sizes, frame = 0, sizeChanged = true;
  let active = -1, lastBlend = NaN, lastHero = NaN, lastRead = NaN;
  let paused = root.classList.contains('motion-paused');

  function measure(y) {
    casework.classList.toggle('is-staged', useStage.matches);
    const screen = window.innerHeight;
    const headerHeight = header.getBoundingClientRect().height;
    const phonePanel = useStage.matches && compact.matches;
    const top = headerHeight + (phonePanel ? consolePanel.getBoundingClientRect().height : 0);
    const line = top + (screen - top) * (phonePanel ? .47 : .44);
    const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const targetTop = top + (phonePanel ? 12 : Math.min(105, screen * .12));
    casework.style.setProperty('--chapter-margin', Math.max(0, targetTop - scrollPadding) + 'px');
    const bounds = steps.map(step => step.getBoundingClientRect());
    const cover = hero.getBoundingClientRect();
    sizes = {
      screen, maxScroll: Math.max(1, root.scrollHeight - screen),
      heroTop: y + cover.top, heroDistance: Math.max(1, cover.height * .88),
      boundaries: bounds.slice(1).map(rect => ({
        center: y + rect.top + Math.min(55, rect.height * .12) - line,
        span: Math.max(52, Math.min(130, rect.height * .29))
      }))
    };
    lastBlend = lastRead = lastHero = NaN;
    sizeChanged = false;
  }

  function renderCase(y) {
    // La transición es reversible. El centro de lectura decide qué capítulo
    // se marca. La hoja nueva cubre la anterior desde su borde inferior.
    let fraction = 0;
    for (const boundary of sizes.boundaries) {
      fraction += ease(clamp(.5 + (y - boundary.center) / boundary.span));
    }
    const current = Math.round(fraction);
    if (active !== current) {
      active = current;
      links.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
        steps[i].classList.toggle('is-current', i === current);
      });
    }
    const blend = paused ? current : Math.round(fraction * 1000) / 1000;
    if (lastBlend === blend) return;
    lastBlend = blend;
    nav.style.setProperty('--tab-shift', (blend * 100) + '%');
    if (!useStage.matches) return;
    sheets.forEach((sheet, i) => {
      const uncovered = i === 0 ? 1 : clamp(blend - i + 1);
      sheet.style.clipPath = 'inset(' + ((1 - uncovered) * 100).toFixed(2) + '% 0 0)';
    });
    const turn = blend % 1;
    deck.style.setProperty('--sheet-edge', ((1 - turn) * 100).toFixed(2) + '%');
    deck.style.setProperty('--edge-alpha', Math.min(1, turn * 8, (1 - turn) * 8).toFixed(2));
  }

  function paint() {
    frame = 0;
    const y = Math.max(0, window.scrollY || 0);
    if (sizeChanged || !sizes) measure(y);
    const progress = Math.round(clamp(y / sizes.maxScroll) * 10000) / 10000;
    if (progress !== lastRead) {
      if (readingLine) readingLine.style.transform = 'scaleX(' + progress + ')';
      lastRead = progress;
    }
    const cover = paused ? 0 : Math.round(clamp((y - sizes.heroTop) / sizes.heroDistance) * 1000) / 1000;
    if (cover !== lastHero) {
      hero.style.setProperty('--progreso', String(cover));
      lastHero = cover;
    }
    renderCase(y);
  }

  function queuePaint() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function refresh() { sizeChanged = true; queuePaint(); }
  window.addEventListener('scroll', queuePaint, {passive:true});
  window.addEventListener('resize', refresh, {passive:true});
  window.addEventListener('pageshow', refresh);
  window.addEventListener('hashchange', queuePaint);
  useStage.addEventListener?.('change', refresh);
  compact.addEventListener?.('change', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  document.addEventListener('feili-motion-change', () => {
    paused = root.classList.contains('motion-paused');
    refresh();
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(refresh);
    [document.body, header, hero, consolePanel, casework].forEach(element => observer.observe(element));
  }
  document.fonts?.ready.then(refresh);
  paint();
})();
