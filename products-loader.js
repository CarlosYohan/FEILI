/* FEILI · Catálogo desde Google Sheets (única fuente en http/https).
   Orden:
   1) sheetsCsvUrl → CSV directo de Google (funciona en Workers / hosting estático)
   2) catalogCsvUrl → proxy PHP (solo si el servidor ejecuta PHP, p. ej. WIMS)
   file:// no puede hacer fetch a Google: muestra aviso de usar servidor local.
*/
(() => {
  'use strict';

  function truthy(v) {
    const s = String(v ?? '').trim().toLowerCase();
    return ['1', 'si', 'sí', 'yes', 'true', 'x'].includes(s);
  }

  function normalizeProduct(raw) {
    const id = String(raw.id ?? '').trim();
    const nombre = String(raw.nombre ?? '').trim();
    if (!id || !nombre) return null;
    const activoRaw = raw.activo;
    if (activoRaw !== undefined && activoRaw !== '' && activoRaw !== true && !truthy(activoRaw)) {
      return null;
    }
    const pagina = raw.paginaFuente;
    return {
      id,
      nombre,
      categoria: String(raw.categoria ?? '').trim(),
      codigo: String(raw.codigo ?? '').trim(),
      descripcion: String(raw.descripcion ?? '').trim(),
      imagen: String(raw.imagen ?? '').trim(),
      precio: String(raw.precio ?? '').trim(),
      moneda: String(raw.moneda ?? 'USD').trim() || 'USD',
      unidad: String(raw.unidad ?? 'unidad').trim() || 'unidad',
      disponible: String(raw.disponible ?? 'consultar').trim() || 'consultar',
      destacado: raw.destacado === true || truthy(raw.destacado),
      paginaFuente: pagina !== '' && pagina != null && !Number.isNaN(Number(pagina))
        ? Number(pagina)
        : (pagina ?? ''),
      activo: true,
      notas: String(raw.notas ?? '').trim(),
    };
  }

  function parseCsv(text) {
    if (!text) return [];
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    const head = text.slice(0, 120).toLowerCase();
    if (head.includes('<!doctype') || head.includes('<html') || head.trimStart().startsWith('<?php')) {
      throw new Error('La respuesta no es un CSV de productos');
    }
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      const n = text[i + 1];
      if (inQuotes) {
        if (c === '"' && n === '"') { cell += '"'; i++; }
        else if (c === '"') inQuotes = false;
        else cell += c;
      } else if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && n === '\n') i++;
        row.push(cell); cell = '';
        if (row.some(v => String(v).trim() !== '')) rows.push(row);
        row = [];
      } else cell += c;
    }
    if (cell.length || row.length) {
      row.push(cell);
      if (row.some(v => String(v).trim() !== '')) rows.push(row);
    }
    if (rows.length < 2) return [];
    const header = rows[0].map(h => String(h).trim());
    const cols = {};
    header.forEach((name, i) => { cols[name] = i; });
    if (cols.id == null || cols.nombre == null) {
      throw new Error('Faltan columnas id o nombre en la fila 1 de la hoja');
    }
    const list = [];
    for (let r = 1; r < rows.length; r++) {
      const line = rows[r];
      const obj = {};
      Object.keys(cols).forEach(name => {
        obj[name] = line[cols[name]] ?? '';
      });
      const p = normalizeProduct(obj);
      if (p) list.push(p);
    }
    return list;
  }

  async function loadCsvUrl(url) {
    const res = await fetch(url, { cache: 'no-cache', mode: 'cors' });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' al leer la hoja');
    return parseCsv(await res.text());
  }

  async function loadJsonEndpoint(url) {
    const res = await fetch(url, { credentials: 'same-origin', cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    if (text.trimStart().startsWith('<?php')) {
      throw new Error('El servidor no ejecuta PHP (se recibió el código fuente)');
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Respuesta del proxy no es JSON');
    }
    if (Array.isArray(data)) return data.map(normalizeProduct).filter(Boolean);
    if (data && Array.isArray(data.products)) {
      return data.products.map(normalizeProduct).filter(Boolean);
    }
    return [];
  }

  function showCatalogStatus(message) {
    const empty = document.getElementById('catalog-empty');
    const count = document.getElementById('result-count');
    if (count) count.textContent = message || '0 referencias';
    if (empty) {
      empty.hidden = false;
      const p = empty.querySelector('p');
      if (p) p.textContent = message;
    }
  }

  window.FEILI_PRODUCTS_READY = (async () => {
    const cfg = window.FEILI_CONFIG || {};
    const sheetsUrl = String(cfg.sheetsCsvUrl || '').trim();
    const proxyUrl = String(cfg.catalogCsvUrl || '').trim();
    const isFile = location.protocol === 'file:';

    if (isFile) {
      window.FEILI_PRODUCTS = [];
      showCatalogStatus(
        'Abre el sitio con un servidor local (npm start o npx serve). file:// no puede leer Google Sheets.'
      );
      console.warn('FEILI: protocolo file:// — usa un servidor HTTP local para cargar el catálogo.');
      return [];
    }

    let list = [];
    let lastError = null;

    // 1) Google Sheets directo (Workers, Netlify, cualquier estático)
    if (sheetsUrl) {
      try {
        list = await loadCsvUrl(sheetsUrl);
        if (list.length) {
          window.FEILI_PRODUCTS = list;
          console.info('FEILI catálogo:', list.length, 'productos (Google Sheets)');
          return list;
        }
        console.info('FEILI: la hoja respondió pero sin filas de producto.');
      } catch (err) {
        lastError = err;
        console.warn('FEILI Google Sheets:', err);
      }
    }

    // 2) Proxy PHP (WIMS u otro hosting con PHP)
    if (proxyUrl) {
      try {
        list = await loadJsonEndpoint(proxyUrl);
        if (list.length) {
          window.FEILI_PRODUCTS = list;
          console.info('FEILI catálogo:', list.length, 'productos (proxy PHP)');
          return list;
        }
      } catch (err) {
        lastError = err;
        console.warn('FEILI proxy:', err);
      }
    }

    window.FEILI_PRODUCTS = [];
    showCatalogStatus(
      lastError
        ? 'No se pudo cargar el catálogo. Revisa la consola (F12) y que la hoja sea pública (Cualquiera con el enlace → Lector).'
        : 'La hoja de productos está vacía.'
    );
    return [];
  })();
})();
