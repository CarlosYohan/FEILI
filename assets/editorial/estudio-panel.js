/* FEILI · Estudio 3D CSS del Panel Solar Bifacial 620W. Arrastre horizontal para rotar. */
(() => {
  'use strict';

  window.prepararPanelSolarFEILI = function (container) {
    if (!container) return null;

    // Inject styles once
    if (!document.getElementById('panel-solar-styles')) {
      const style = document.createElement('style');
      style.id = 'panel-solar-styles';
      style.textContent = `
        .panel-solar-visor {
          position: absolute; inset: 0; display: flex; justify-content: center; align-items: center;
          background: linear-gradient(160deg, #e8e6df 0%, #f3f2ec 50%, #ddd9d0 100%);
          perspective: 1800px; overflow: hidden; cursor: grab; user-select: none; touch-action: none;
        }
        .panel-solar-visor:active { cursor: grabbing; }
        .ps-card {
          width: min(42%, 260px); height: min(72%, 440px); position: relative;
          transform-style: preserve-3d; transition: transform 0.08s ease-out;
        }
        .ps-face {
          position: absolute; width: 100%; height: 100%; backface-visibility: hidden;
          border-radius: 2px; border: 10px solid #cbd5e1;
          box-shadow: 12px 0 28px rgba(0,0,0,0.22), inset 2px 2px 3px #f8fafc, inset -2px -2px 4px #94a3b8, inset 0 0 0 2px #334155, inset 0 0 16px rgba(0,0,0,0.85);
          display: flex; justify-content: center; align-items: center; overflow: hidden;
        }
        .ps-front { background: #0b2a5c; transform: translateZ(8px); }
        .ps-back { background: #0b2a5c; transform: translateZ(-8px) rotateY(180deg); }
        .ps-side { position: absolute; background: #cbd5e1; backface-visibility: hidden; box-shadow: inset 0 0 6px rgba(0,0,0,0.25); }
        .ps-side-r { width: 16px; height: 100%; right: -8px; top: 0; transform: rotateY(90deg); background: linear-gradient(to right, #94a3b8, #cbd5e1 30%, #f8fafc 50%, #94a3b8 80%, #64748b); }
        .ps-side-l { width: 16px; height: 100%; left: -8px; top: 0; transform: rotateY(-90deg); background: linear-gradient(to left, #94a3b8, #cbd5e1 30%, #f8fafc 50%, #94a3b8 80%, #64748b); }
        .ps-side-t { height: 16px; width: 100%; top: -8px; left: 0; transform: rotateX(90deg); background: linear-gradient(to bottom, #94a3b8, #cbd5e1 30%, #f8fafc 50%, #94a3b8 80%, #64748b); }
        .ps-side-b { height: 16px; width: 100%; bottom: -8px; left: 0; transform: rotateX(-90deg); background: linear-gradient(to top, #94a3b8, #cbd5e1 30%, #f8fafc 50%, #94a3b8 80%, #64748b); }
        .ps-face::after {
          content: ''; position: absolute; top: 50%; left: 0; width: 100%; height: 6px;
          background: rgba(255,255,255,0.7); transform: translateY(-50%); z-index: 5;
          box-shadow: 0 2px 3px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.8);
        }
        .ps-grid {
          display: grid; grid-template-columns: repeat(6, 1fr); grid-template-rows: repeat(24, 1fr);
          gap: 1.5px; width: 100%; height: 100%; background: #0f172a; padding: 1.5px; z-index: 1;
        }
        .ps-cell {
          background: #0b2a5c;
          background-image: repeating-linear-gradient(to bottom, transparent, transparent 9%, rgba(255,255,255,0.07) 9%, rgba(255,255,255,0.07) 10%);
          border-radius: 0.5px; position: relative; overflow: hidden;
        }
        .ps-cell::after {
          content: ''; position: absolute; inset: 0;
          background-image: repeating-linear-gradient(to right, transparent, transparent 15%, rgba(255,255,255,0.18) 15%, rgba(255,255,255,0.18) 17%);
        }
        .ps-cell.l { background-color: #113670; }
        .ps-cell.d { background-color: #071e44; }
        .ps-back .ps-cell { background-color: #142a4a; }
        .ps-connectors {
          position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
          display: flex; gap: 60px; z-index: 10;
        }
        .ps-box {
          width: 48px; height: 18px; background: linear-gradient(to bottom, #334155, #1e293b, #0f172a);
          border-radius: 2px; box-shadow: 3px 4px 8px rgba(0,0,0,0.6); border: 1px solid #0f172a; position: relative;
        }
        .ps-cable {
          width: 32px; height: 6px; background: linear-gradient(to bottom, #111, #444, #111);
          position: absolute; top: 50%; transform: translateY(-50%); border-radius: 2px;
        }
        .ps-box:first-child .ps-cable { right: -32px; }
        .ps-box:last-child .ps-cable { left: -32px; }
        .ps-label {
          position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%);
          background: rgba(4,43,107,0.85); color: #ffd700; font: 700 0.7rem/1 'Segoe UI', sans-serif;
          padding: 4px 10px; border-radius: 3px; letter-spacing: 0.5px; z-index: 20; white-space: nowrap;
        }
      `;
      document.head.appendChild(style);
    }

    container.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'ps-card';
    card.innerHTML = `
      <div class="ps-face ps-front"><div class="ps-grid" id="ps-front-grid"></div></div>
      <div class="ps-face ps-back">
        <div class="ps-grid" id="ps-back-grid"></div>
        <div class="ps-connectors">
          <div class="ps-box"><div class="ps-cable"></div></div>
          <div class="ps-box"><div class="ps-cable"></div></div>
        </div>
      </div>
      <div class="ps-side ps-side-r"></div>
      <div class="ps-side ps-side-l"></div>
      <div class="ps-side ps-side-t"></div>
      <div class="ps-side ps-side-b"></div>
      <div class="ps-label">620W BIFACIAL</div>
    `;
    container.appendChild(card);

    function fillGrid(id) {
      const g = document.getElementById(id);
      if (!g) return;
      for (let i = 0; i < 144; i++) {
        const c = document.createElement('div');
        c.className = 'ps-cell';
        const r = Math.random();
        if (r > 0.82) c.classList.add('l');
        else if (r < 0.12) c.classList.add('d');
        g.appendChild(c);
      }
    }
    fillGrid('ps-front-grid');
    fillGrid('ps-back-grid');

    let isDragging = false, prevX = 0, rot = -25;
    card.style.transform = `rotateY(${rot}deg)`;

    const onDown = (e) => {
      isDragging = true;
      prevX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      card.style.transition = 'none';
      container.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!isDragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      rot += (x - prevX) * 0.55;
      card.style.transform = `rotateY(${rot}deg)`;
      prevX = x;
    };
    const onUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      card.style.transition = 'transform 0.12s ease-out';
      container.releasePointerCapture?.(e.pointerId);
    };

    container.addEventListener('pointerdown', onDown);
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);
    container.addEventListener('pointerleave', (e) => { if (e.buttons === 0) onUp(e); });

    return {
      girar(deg) { rot += deg; card.style.transform = `rotateY(${rot}deg)`; },
      acercar() {},
      restablecer() { rot = -25; card.style.transform = `rotateY(${rot}deg)`; },
      destruir() {
        container.removeEventListener('pointerdown', onDown);
        container.removeEventListener('pointermove', onMove);
        container.removeEventListener('pointerup', onUp);
        container.innerHTML = '';
      }
    };
  };
})();
