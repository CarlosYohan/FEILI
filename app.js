/* Catálogo y consultas FEILI. Productos desde Sheets/CSV o respaldo local. */
(() => {
  'use strict';

  const boot = async () => {
  if (window.FEILI_PRODUCTS_READY) {
    try { await window.FEILI_PRODUCTS_READY; } catch (_) { /* respaldo local */ }
  }

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const root = document.documentElement;
  root.classList.add('has-js');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const icon = name => '<svg class="icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  const clampQty = value => Math.max(1, Math.min(9999, Math.trunc(Number(value) || 1)));
  const products = Array.isArray(window.FEILI_PRODUCTS) ? window.FEILI_PRODUCTS : [];
  const byId = new Map(products.map(product => [product.id, product]));
  const cfg = window.FEILI_CONFIG || {};
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'feili-consulta-productos-v1';

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Navegación móvil
  const menu = $('.menu-toggle');
  const nav = $('#mobile-menu');
  function setMenu(open, returnFocus = false) {
    if (!menu || !nav) return;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.innerHTML = icon(open ? 'close' : 'menu');
    nav.hidden = !open;
    if (open) nav.querySelector('a')?.focus();
    if (returnFocus) menu.focus();
  }
  menu?.addEventListener('click', () => setMenu(nav.hidden));
  nav?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', event => {
    if (nav && !nav.hidden && !event.target.closest('.site-header')) setMenu(false);
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav && !nav.hidden) setMenu(false, true);
  });
  matchMedia('(min-width: 761px)').addEventListener?.('change', event => { if (event.matches) setMenu(false); });

  // El visitante elige la escena. El movimiento ambiental se puede pausar.
  const scenes = {
    buque: ['Buque portacontenedores', 'Ilustración axonométrica de un buque portacontenedores cargado.'],
    terminal: ['Terminal portuaria', 'Grúa pórtico trasladando un contenedor en una terminal portuaria.'],
    almacen: ['Almacén de mercancías', 'Ilustración de un almacén con andenes de carga, camión y montacargas.']
  };
  const sceneNotes = {
    buque: ['La carga', 'Cómo describir la carga', 'Indica el producto, la cantidad y la unidad de compra que necesitas, por ejemplo, cajas, sacos o unidades.'],
    terminal: ['El traslado', 'Qué consultar sobre el traslado', 'Indica el destino previsto para que el equipo pueda estudiar contigo las condiciones de transporte y entrega.'],
    almacen: ['La recepción', 'Qué confirmar antes de recibir', 'Contrasta el modelo, la presentación y el número de unidades con las condiciones de tu propuesta.']
  };
  const noteToggle = $('#scene-note-toggle');
  const notePanel = $('#scene-note-panel');
  function toggleNote(open) {
    if (!noteToggle) return;
    notePanel.hidden = !open;
    noteToggle.setAttribute('aria-expanded', String(open));
    $('#scene-note-icon').innerHTML = icon(open ? 'close' : 'plus');
  }
  noteToggle?.addEventListener('click', () => toggleNote(notePanel.hidden));
  document.addEventListener('click', event => {
    if (notePanel && !notePanel.hidden && !event.target.closest('.scene-note')) toggleNote(false);
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && notePanel && !notePanel.hidden) { toggleNote(false); noteToggle.focus(); }
  });
  const sceneButtons = $$('[data-scene]');
  const board = $('#scene-board');
  const sceneName = $('#scene-name');
  const illustrations = new Map();
  let pendingScene = 'buque';
  if (board) {
    const first = board.querySelector('img');
    first.classList.add('is-current');
    illustrations.set('buque', Promise.resolve(first));
    sceneName.setAttribute('aria-live', 'polite');
  }
  function loadIllustration(key) {
    if (!illustrations.has(key)) {
      const img = new Image(760, 460);
      img.alt = scenes[key][1];
      img.setAttribute('aria-hidden', 'true');
      const ready = new Promise((resolve, reject) => {
        img.onload = async () => {
          try { await img.decode?.(); } catch { /* La imagen ya está disponible. */ }
          board.append(img);
          // Registrar la capa transparente antes de iniciar el fundido.
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(img)));
        };
        img.onerror = () => { illustrations.delete(key); reject(new Error('Ilustración no disponible')); };
        img.src = 'assets/escenas/' + key + '.svg';
      });
      illustrations.set(key, ready);
    }
    return illustrations.get(key);
  }
  async function selectScene(key) {
    if (!scenes[key] || key === pendingScene || !board) return;
    pendingScene = key;
    try {
      const next = await loadIllustration(key);
      if (key !== pendingScene) return;
      for (const image of board.querySelectorAll('img')) {
        image.classList.toggle('is-current', image === next);
        if (image === next) image.removeAttribute('aria-hidden');
        else image.setAttribute('aria-hidden', 'true');
        image.removeAttribute('id');
      }
      next.id = 'scene-image';
      board.dataset.sceneView = key;
      sceneName.textContent = 'Ilustración · ' + scenes[key][0];
      toggleNote(false);
      $('#scene-note-label').textContent = sceneNotes[key][0];
      $('#scene-note-title').textContent = sceneNotes[key][1];
      $('#scene-note-copy').textContent = sceneNotes[key][2];
      sceneButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scene === key)));
    } catch {
      if (key !== pendingScene) return;
      pendingScene = board.dataset.sceneView;
      notify('No se ha podido cargar esta ilustración.');
    }
  }
  sceneButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectScene(button.dataset.scene));
    button.addEventListener('keydown', event => {
      const moves = { ArrowLeft: (index + 2) % 3, ArrowRight: (index + 1) % 3, Home: 0, End: 2 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      sceneButtons[moves[event.key]].focus();
      selectScene(sceneButtons[moves[event.key]].dataset.scene);
    });
  });
  const motionKey = 'feili-movimiento-pausado';
  let userPaused = false;
  try { userPaused = sessionStorage.getItem(motionKey) === '1'; } catch { /* Preferencia local opcional. */ }
  const motion = $('.motion-toggle');
  function syncMotion() {
    const paused = userPaused || reduced.matches;
    root.classList.toggle('motion-paused', paused);
    document.dispatchEvent(new Event('feili-motion-change'));
    if (!motion) return;
    motion.hidden = reduced.matches;
    motion.setAttribute('aria-pressed', String(paused));
    const name = paused ? 'Reanudar movimiento' : 'Pausar movimiento';
    motion.setAttribute('aria-label', name);
    motion.title = name;
    motion.innerHTML = icon(paused ? 'play' : 'pause');
  }
  motion?.addEventListener('click', () => {
    userPaused = !userPaused;
    try { sessionStorage.setItem(motionKey, userPaused ? '1' : '0'); } catch { /* Sigue aplicándose en esta página. */ }
    syncMotion();
  });
  reduced.addEventListener?.('change', syncMotion);
  syncMotion();

  // Lista compatible con la edición anterior. El transporte en enlaces sólo
  // se usa para archivos locales o si el navegador bloquea el almacenamiento.
  let storageAvailable = true;
  let cart = {};
  function cleanCart(value) {
    const result = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
    Object.entries(value).forEach(([id, quantity]) => {
      const numeric = Number(quantity);
      if (byId.has(id) && Number.isInteger(numeric) && numeric > 0) result[id] = clampQty(numeric);
    });
    return result;
  }
  function savedCart() {
    let raw;
    try { raw = localStorage.getItem(storageKey); }
    catch { storageAvailable = false; return {}; }
    try { return cleanCart(JSON.parse(raw || '{}')); }
    catch { return {}; }
  }
  document.addEventListener('feili-enlaces-nuevos', syncLocalLinks);
  const packedCart = () => Object.entries(cart).map(([id, qty]) => id + '.' + qty).join(',');
  function unpackCart(raw) {
    return cleanCart(Object.fromEntries(String(raw).split(',').map(entry => entry.split('.'))));
  }
  function syncLocalLinks() {
    if (location.protocol !== 'file:' && storageAvailable) return;
    // Incluye listas vacías para reemplazar selecciones antiguas de otras páginas.
    const packed = packedCart();
    $$('a[href]').forEach(link => {
      const target = link.getAttribute('href');
      if (!target || target.startsWith('#')) return;
      const url = new URL(target, location.href);
      if (url.protocol !== location.protocol || url.host !== location.host || !/\.html$/i.test(url.pathname)) return;
      url.hash = url.hash.slice(1).split('~lista=')[0] + '~lista=' + packed;
      link.href = url.href;
    });
  }
  cart = savedCart();
  const [sectionId, incomingSelection] = location.hash.slice(1).split('~lista=');
  if (incomingSelection !== undefined) {
    cart = unpackCart(incomingSelection);
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch { storageAvailable = false; }
    if (storageAvailable) {
      const cleanURL = new URL(location.href);
      cleanURL.hash = sectionId;
      try { history.replaceState(history.state, '', cleanURL); } catch { /* Visor de archivos sin historial. */ }
    }
    if (sectionId) requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView());
  }
  function persistCart(keepRows = false) {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); }
    catch { storageAvailable = false; }
    renderSelection(keepRows);
  }
  function addProduct(id, quantity = 1) {
    if (!byId.has(id)) return;
    cart[id] = Math.min(9999, (cart[id] || 0) + clampQty(quantity));
    persistCart();
  }
  let toastTimer;
  function notify(message) {
    const toast = $('#feili-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.classList.remove('show'); }, 2500);
  }

  // Fichas de referencia en la portada y en el catálogo
  function formatPrice(product) {
    const precio = String(product.precio || '').trim();
    if (!precio) return '';
    const moneda = esc(product.moneda || 'USD');
    const unidad = product.unidad ? ' / ' + esc(product.unidad) : '';
    return `<span class="product-price">${esc(precio)} <small>${moneda}${unidad}</small></span>`;
  }
  function createCard(product) {
    const name = esc(product.nombre), id = esc(product.id);
    const price = formatPrice(product);
    const code = product.codigo ? `<span class="product-code">${esc(product.codigo)}</span>` : '';
    return `<article class="product-card" data-product="${id}">
      <button class="product-media" type="button" data-action="view" data-id="${id}" aria-label="Ver ficha de ${name}"><img src="${esc(product.imagen)}" alt="" loading="lazy" decoding="async" width="180" height="125"></button>
      <div class="product-info"><span class="product-meta">${esc(product.categoria)}</span><h3>${name}</h3>
      ${code}${price}
      <div class="product-foot">
      <button class="product-open" type="button" data-action="view" data-id="${id}" aria-label="Ver ficha de ${name}">Ver ficha</button>
      <button class="add-product" type="button" data-action="add" data-id="${id}" aria-label="Añadir ${name} a mi lista" title="Añadir a mi lista">${icon('plus')}</button></div></div></article>`;
  }
  const totals = new Map();
  products.forEach(p => totals.set(p.categoria, (totals.get(p.categoria) || 0) + 1));
  $$('[data-category-count]').forEach(label => {
    const count = totals.get(label.dataset.categoryCount) || 0;
    label.textContent = count + (count === 1 ? ' referencia' : ' referencias');
  });
  const categoryTotal = $('[data-category-total]');
  if (categoryTotal) categoryTotal.textContent = 'Ver las ' + totals.size + ' categorías';
  const featured = $('#featured-products');
  if (featured) {
    const highlighted = products.filter(p => p.destacado);
    const fallbackIds = ['P14-01', 'P23-02', 'P25-02', 'P36-05'];
    const list = (highlighted.length ? highlighted : fallbackIds.map(id => byId.get(id)).filter(Boolean)).slice(0, 8);
    featured.innerHTML = list.map(createCard).join('');
  }
  const searchInput = $('#product-search');
  const categoryFilter = $('#category-filter');
  const sortFilter = $('#sort-filter');
  const grid = $('#catalog-grid');
  let fichaInline = null;
  if (grid) {
    const categories = [...new Set(products.map(p => p.categoria))].sort((a, b) => a.localeCompare(b, 'es'));
    categories.forEach(category => categoryFilter.add(new Option(category, category)));
    if (categories.includes(params.get('categoria'))) categoryFilter.value = params.get('categoria');
    searchInput.value = params.get('buscar') || '';
    if (['name', 'category'].includes(params.get('orden'))) sortFilter.value = params.get('orden');
    const indexed = products.map(product => ({
      product, search: norm([product.nombre, product.codigo, product.categoria, product.id, product.descripcion].join(' '))
    }));
    let matched = [], visible = 0;
    function appendPage() {
      const start = visible;
      visible = Math.min(start + 24, matched.length);
      grid.insertAdjacentHTML('beforeend', matched.slice(start, visible).map(createCard).join(''));
      $('#result-count').textContent = matched.length
        ? visible + ' de ' + matched.length + (matched.length === 1 ? ' referencia' : ' referencias')
        : '0 referencias';
      $('#load-more').hidden = visible >= matched.length;
      $('#catalog-empty').hidden = matched.length !== 0;
    }
    function applyFilters(updateAddress = true) {
      const category = categoryFilter.value;
      const term = searchInput.value.trim();
      const tokens = norm(term).split(/\s+/).filter(Boolean);
      matched = indexed.filter(({product, search}) =>
        (category === 'todas' || category === product.categoria) && tokens.every(token => search.includes(token))
      ).map(entry => entry.product);
      if (sortFilter.value === 'name') matched.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      if (sortFilter.value === 'category') matched.sort((a, b) =>
        a.categoria.localeCompare(b.categoria, 'es') || a.nombre.localeCompare(b.nombre, 'es')
      );
      $('#clear-filters').hidden = !term && category === 'todas' && sortFilter.value === 'default';
      if (updateAddress) {
        const url = new URL(location.href);
        const filters = {categoria: category === 'todas' ? '' : category, buscar: term, orden: sortFilter.value === 'default' ? '' : sortFilter.value};
        Object.entries(filters).forEach(([key, value]) => { if (value) url.searchParams.set(key, value); else url.searchParams.delete(key); });
        try { history.replaceState(history.state, '', url); } catch { /* Algunos lectores de archivos impiden cambiar la URL local. */ }
      }
      cerrarFichaEnLinea(false);
      grid.replaceChildren();
      visible = 0;
      appendPage();
    }
    searchInput.addEventListener('input', () => applyFilters());
    categoryFilter.addEventListener('change', () => applyFilters());
    sortFilter.addEventListener('change', () => applyFilters());
    $('#clear-filters').addEventListener('click', () => {
      searchInput.value = '';
      categoryFilter.value = 'todas';
      sortFilter.value = 'default';
      applyFilters();
      searchInput.focus();
    });
    $('#load-more').addEventListener('click', () => {
      const firstNew = visible;
      appendPage();
      grid.querySelectorAll('.product-card')[firstNew]?.querySelector('button')?.focus();
    });
    applyFilters(false);
  }

  // Diálogos nativos, con foco restaurado al control que los abrió.
  const productDialog = $('#product-dialog');
  const drawer = $('#quote-drawer');
  let returnTarget, activeDialog;
  function openDialog(dialog, trigger) {
    if (!dialog || activeDialog === dialog) return;
    if (activeDialog) closeDialog(activeDialog, false);
    if (trigger?.isConnected && !trigger.closest('dialog')) returnTarget = trigger;
    activeDialog = dialog;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('has-dialog');
    const close = dialog.querySelector('[data-close]');
    close?.focus({preventScroll:true});
  }
  function closeDialog(dialog, restore = true) {
    if (!dialog?.open) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    if (activeDialog === dialog) activeDialog = null;
    document.body.classList.remove('has-dialog');
    if (restore && returnTarget?.isConnected) returnTarget.focus({preventScroll:true});
  }
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDialog(dialog);
    });
  });
  function cerrarFichaEnLinea(devolverFoco = true) {
    if (!fichaInline) return;
    const {panel, tarjeta, disparador} = fichaInline;
    panel.remove();
    tarjeta.classList.remove('lectura-abierta');
    tarjeta.querySelectorAll('[data-action="view"]').forEach(b => {
      b.setAttribute('aria-expanded','false');
      b.removeAttribute('aria-controls');
    });
    fichaInline = null;
    if (devolverFoco && disparador.isConnected) disparador.focus({preventScroll:true});
  }
  function situarFichaEnLinea() {
    if (!fichaInline) return;
    const {panel, tarjeta} = fichaInline;
    const tarjetas = [...grid.querySelectorAll(':scope > .product-card')];
    const columnas = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length);
    const fila = Math.floor(tarjetas.indexOf(tarjeta) / columnas);
    const ultima = tarjetas[Math.min(tarjetas.length, (fila + 1) * columnas) - 1];
    if (ultima && ultima.nextElementSibling !== panel) ultima.after(panel);
  }
  function detalleProducto(producto, enLinea) {
    const nombre = esc(producto.nombre), id = esc(producto.id);
    const code = producto.codigo ? '<div><dt>Código del catálogo</dt><dd>' + esc(producto.codigo) + '</dd></div>' : '';
    const precio = String(producto.precio || '').trim();
    const priceRow = precio
      ? '<div><dt>Precio de referencia</dt><dd>' + esc(precio) + ' ' + esc(producto.moneda || 'USD')
        + (producto.unidad ? ' / ' + esc(producto.unidad) : '')
        + ' <small class="price-note">(a confirmar)</small></dd></div>'
      : '';
    const dispMap = { si: 'Disponible', no: 'No disponible', consultar: 'Por confirmar' };
    const dispKey = String(producto.disponible || 'consultar').toLowerCase();
    const dispLabel = dispMap[dispKey] || esc(producto.disponible || 'Por confirmar');
    const desc = producto.descripcion
      ? '<p class="product-desc">' + esc(producto.descripcion) + '</p>'
      : '';
    const pagina = producto.paginaFuente !== '' && producto.paginaFuente != null
      ? '<div><dt>Catálogo</dt><dd>pág. ' + esc(producto.paginaFuente) + '</dd></div>'
      : '';
    const tituloId = enLinea ? 'titulo-ficha-integrada' : 'product-dialog-title';
    return `<div class="detail-layout"><div class="detalle-foto"><div class="detail-image"><img src="${esc(producto.imagen)}" alt="${nombre}" width="238" height="184"></div>
      <button type="button" data-zoom-foto aria-pressed="false" class="link-tinta">Ampliar fotografía</button></div><div class="detail-content">
      <div class="eyebrow"><span aria-hidden="true"></span>Ficha de referencia</div><h2 tabindex="-1" id="${tituloId}">${nombre}</h2>
      ${desc}
      <dl><div><dt>Categoría</dt><dd>${esc(producto.categoria)}</dd></div><div><dt>Referencia web</dt><dd>${id}</dd></div>${code}${priceRow}
      ${pagina}<div><dt>Disponibilidad</dt><dd>${dispLabel}</dd></div></dl>
      <div class="detail-actions"><label class="field">Cantidad<input data-detail-quantity type="number" min="1" max="9999" step="1" value="1" inputmode="numeric" required></label>
      <a class="button button-orange" data-consulta="${id}" href="contacto.html?interes=Productos%20del%20cat%C3%A1logo&amp;referencia=${id}&amp;cantidad=1">Consultar esta referencia</a></div>
      <div class="ficha-secundarias"><button class="text-link" type="button" data-action="add" data-id="${id}">${icon('plus')}Añadir a mi lista</button><button type="button" class="text-link" data-open-list>Ver mi lista</button></div>
      <p class="detail-status" role="status"></p></div></div>`;
  }
  function openProduct(id, trigger) {
    const product = byId.get(id);
    if (!product) return;
    const tarjeta = trigger.closest('.product-card');
    if (grid && tarjeta && grid.contains(tarjeta)) {
      if (fichaInline?.tarjeta === tarjeta) {cerrarFichaEnLinea();return;}
      cerrarFichaEnLinea(false);
      const panel = document.createElement('section');
      panel.className = 'ficha-en-linea';
      panel.id = 'ficha-abierta';
      panel.setAttribute('aria-labelledby','titulo-ficha-integrada');
      panel.innerHTML = '<button type="button" class="icon-button ficha-cerrar" data-cerrar-ficha aria-label="Cerrar ficha">' + icon('close') + '</button>' + detalleProducto(product,true);
      fichaInline = {panel,tarjeta,disparador:trigger};
      situarFichaEnLinea();
      tarjeta.classList.add('lectura-abierta');
      tarjeta.querySelectorAll('[data-action="view"]').forEach(b => {b.setAttribute('aria-expanded','true');b.setAttribute('aria-controls',panel.id);});
      panel.querySelector('h2').focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest',behavior:root.classList.contains('motion-paused') ? 'auto' : 'smooth'});
    } else {
      $('#product-detail').innerHTML = detalleProducto(product,false);
      openDialog(productDialog, trigger);
    }
    syncLocalLinks();
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && fichaInline && !activeDialog) cerrarFichaEnLinea();
  });
  if (grid && 'ResizeObserver' in window) {
    let ancho = 0;
    new ResizeObserver(entries => {
      const nuevo = entries[0].contentRect.width;
      if (nuevo !== ancho) {ancho = nuevo;situarFichaEnLinea();}
    }).observe(grid);
  }
  function actualizarEnlaceConsulta(detalle) {
    const cantidad = detalle.querySelector('[data-detail-quantity]');
    const enlace = detalle.querySelector('[data-consulta]');
    if (!cantidad || !enlace) return;
    const url = new URL(enlace.href);
    url.searchParams.set('cantidad', String(clampQty(cantidad.value)));
    enlace.href = url.href;
  }
  document.addEventListener('input', event => {
    if (event.target.matches('[data-detail-quantity]')) actualizarEnlaceConsulta(event.target.closest('.detail-layout'));
  });
  document.addEventListener('click', event => {
    const enlace = event.target.closest('[data-consulta]');
    if (enlace) {
      const detalle = enlace.closest('.detail-layout');
      if (!detalle.querySelector('[data-detail-quantity]').reportValidity()) event.preventDefault();
      else actualizarEnlaceConsulta(detalle);
    }
    const zoom = event.target.closest('[data-zoom-foto]');
    if (zoom) {
      const activo = zoom.closest('.detalle-foto').querySelector('.detail-image').classList.toggle('ampliada');
      zoom.textContent = activo ? 'Ver fotografía completa' : 'Ampliar fotografía';
      zoom.setAttribute('aria-pressed',String(activo));
    }
    if (event.target.closest('[data-cerrar-ficha]')) cerrarFichaEnLinea();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.close) { closeDialog(document.getElementById(button.dataset.close)); return; }
    if (button.id === 'quote-fab' || button.hasAttribute('data-open-list')) { openDialog(drawer, button); return; }
    const {action, id} = button.dataset;
    if (!byId.has(id)) return;
    if (action === 'view') { openProduct(id, button); return; }
    if (action !== 'add') return;
    const inDetail = button.closest('.detail-layout');
    const amount = inDetail?.querySelector('[data-detail-quantity]');
    if (amount && !amount.reportValidity()) return;
    addProduct(id, amount?.value ?? 1);
    if (inDetail) {
      inDetail.querySelector('.detail-status').textContent = 'Cantidad en tu lista: ' + cart[id] + '.';
    } else {
      notify(byId.get(id).nombre + ' · añadido a tu lista');
      button.classList.add('added');
      button.innerHTML = icon('check');
      setTimeout(() => { button.classList.remove('added'); button.innerHTML = icon('plus'); }, 1100);
    }
  });

  // La lista y el formulario leen los mismos identificadores y cantidades.
  const contactSelected = $('#contact-selected');
  const quoteItems = $('#quote-items');
  function renderSelection(keepRows = false) {
    const entries = Object.entries(cart);
    const total = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
    const count = $('#quote-count');
    count.hidden = total === 0;
    count.textContent = total > 99 ? '99+' : total;
    $('#quote-fab').setAttribute('aria-label', total ? 'Abrir mi lista de consulta, ' + total + (total === 1 ? ' unidad' : ' unidades') : 'Abrir mi lista de consulta');
    $('#clear-quote').hidden = !entries.length;
    $('#prepare-quote').hidden = !entries.length;
    if (!keepRows && quoteItems) quoteItems.innerHTML = entries.length ? entries.map(([id, qty]) => {
      const product = byId.get(id);
      const name = esc(product.nombre);
      return `<div class="quote-line"><img src="${esc(product.imagen)}" alt="" width="62" height="62"><div><strong>${name}</strong><small>${esc(product.codigo || id)}</small>
      <div class="quote-controls"><button type="button" data-qty="minus" data-id="${esc(id)}" aria-label="Restar una unidad de ${name}">−</button>
      <input type="number" min="1" max="9999" step="1" inputmode="numeric" value="${qty}" data-qty="set" data-id="${esc(id)}" aria-label="Cantidad de ${name}">
      <button type="button" data-qty="plus" data-id="${esc(id)}" aria-label="Añadir una unidad de ${name}">+</button>
      <button type="button" class="quote-remove" data-qty="remove" data-id="${esc(id)}" aria-label="Quitar ${name}">Quitar</button></div></div></div>`;
    }).join('') : '<div class="empty-cart"><p>Aún no has seleccionado productos para consultar.</p><a class="text-link" href="catalogo.html">Explorar el catálogo</a></div>';
    if (contactSelected) {
      contactSelected.hidden = !entries.length;
      $('#contact-selected-items').innerHTML = entries.map(([id, quantity]) =>
        '<div class="contact-selected-row"><span>' + esc(byId.get(id).nombre) + '</span><strong>× ' + quantity + '</strong></div>'
      ).join('');
    }
    syncLocalLinks();
  }
  function changeQuantity(control) {
    const {id, qty} = control.dataset;
    if (!byId.has(id)) return;
    if (qty === 'remove' || (qty === 'minus' && cart[id] === 1)) delete cart[id];
    else if (qty === 'minus') cart[id] = Math.max(1, (cart[id] || 1) - 1);
    else if (qty === 'plus') cart[id] = clampQty((cart[id] || 0) + 1);
    else if (qty === 'set') {
      cart[id] = clampQty(control.value);
      control.value = String(cart[id]);
      persistCart(true);
      return;
    }
    persistCart();
    const next = $$(`[data-qty="${qty}"]`, quoteItems).find(el => el.dataset.id === id) || $('button', quoteItems) || $('#close-drawer');
    next?.focus({preventScroll:true});
  }
  quoteItems?.addEventListener('click', event => {
    const control = event.target.closest('button[data-qty]');
    if (control) changeQuantity(control);
  });
  quoteItems?.addEventListener('change', event => {
    if (event.target.matches('input[data-qty="set"]')) changeQuantity(event.target);
  });
  function clearCart() {
    if (Object.keys(cart).length && window.confirm('¿Vaciar la lista completa de productos?')) {
      cart = {};
      persistCart();
      (activeDialog === drawer ? $('#close-drawer') : $('#contact-interest'))?.focus();
    }
  }
  $('#clear-quote').addEventListener('click', clearCart);
  $('#remove-all-contact')?.addEventListener('click', clearCart);
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) { cart = savedCart(); renderSelection(); }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && storageAvailable && location.protocol !== 'file:') { cart = savedCart(); renderSelection(); }
  });
  renderSelection();

  // Formulario de consulta: mensaje estructurado, correo y WhatsApp.
  const form = $('#contact-form');
  if (!form) return;
  try {
  const result = $('#message-output');
  const output = $('#generated-message');
  const interest = $('#contact-interest');
  const initial = params.get('interes');
  if (initial && [...interest.options].some(o => o.value === initial)) interest.value = initial;
  else if (initial) { interest.value = 'Otro'; form.elements.mensaje.value = 'Estoy interesado en ' + initial + '.\n'; }
  else if (Object.keys(cart).length) interest.value = 'Productos del catálogo';

  const requestedProduct = byId.get(params.get('referencia'));
  if (requestedProduct && !form.elements.mensaje.value) {
    const code = ' (' + (requestedProduct.codigo || requestedProduct.id) + ')';
    form.elements.mensaje.value = 'Quisiera consultar la disponibilidad y las condiciones de ' + requestedProduct.nombre + code + '.';
    if (params.has('cantidad')) {
      const unidades = clampQty(params.get('cantidad'));
      form.elements.mensaje.value += '\nCantidad solicitada: ' + unidades + (unidades === 1 ? ' unidad.' : ' unidades.');
    }
    if (!initial) interest.value = 'Productos del catálogo';
  }

  const fragmentoGuia = new URLSearchParams(sectionId);
  let resumenGuia = fragmentoGuia.get('resumen') || '';
  const tokenGuia = fragmentoGuia.get('guia');
  if (tokenGuia) {
    try {
      const borrador = JSON.parse(sessionStorage.getItem('feili-guia-actual') || 'null');
      if (borrador?.token === tokenGuia && typeof borrador.texto === 'string') resumenGuia = borrador.texto;
    } catch { /* La consulta también se puede redactar directamente. */ }
  }
  if (resumenGuia && !form.elements.mensaje.value) form.elements.mensaje.value = resumenGuia.slice(0, 2600);

  const officialText = [cfg.correo, cfg.telefonoTexto].filter(Boolean).join(' · ');
  const officialRow = $('#official-row');
  const configuredContact = $('#configured-contact');
  if (officialText && configuredContact) {
    configuredContact.textContent = officialText;
    if (officialRow) officialRow.hidden = false;
  }
  const emailDestEl = $('#send-email-dest');
  const waDestEl = $('#send-wa-dest');
  if (emailDestEl && cfg.correo) emailDestEl.textContent = cfg.correo;
  if (waDestEl && cfg.telefonoTexto) waDestEl.textContent = cfg.telefonoTexto;

  let formDirty = false;
  form.addEventListener('input', () => { formDirty = true; });
  form.addEventListener('change', () => { formDirty = true; });
  window.addEventListener('beforeunload', event => {
    if (formDirty && !form.hidden) { event.preventDefault(); event.returnValue = ''; }
  });

  function contactField(name) {
    return String(form.elements[name]?.value || '').trim();
  }

  function buildMessageLines() {
    const lines = [
      'CONSULTA COMERCIAL · FEILI',
      '────────────────────────',
      'Nombre: ' + (contactField('nombre') || 'No indicado'),
      'Empresa: ' + (contactField('empresa') || 'No indicada'),
      'Correo: ' + (contactField('email') || 'No indicado'),
      'Teléfono / WhatsApp: ' + (contactField('telefono') || 'No indicado'),
      'Motivo: ' + (contactField('interes') || 'No indicado'),
      '',
      'Mensaje:',
      contactField('mensaje') || '(Sin descripción)'
    ];
    const entries = Object.entries(cart);
    if (entries.length) {
      lines.push('', 'Referencias y cantidades estimadas:');
      entries.forEach(([id, qty]) => {
        const product = byId.get(id);
        if (!product) return;
        lines.push('• ' + product.nombre + ' | ' + (product.codigo || id) + ' | ' + qty + (qty === 1 ? ' unidad' : ' unidades'));
      });
    }
    lines.push('', 'Solicito confirmación de precio, existencias, especificaciones, garantías y condiciones vigentes.');
    return lines;
  }

  function buildWhatsAppText() {
    const nombre = contactField('nombre') || 'Cliente';
    const empresa = contactField('empresa');
    const motivo = contactField('interes') || 'Consulta comercial';
    const mensaje = contactField('mensaje') || '';
    const parts = [
      '*Consulta comercial FEILI*',
      '',
      '👤 *' + nombre + '*' + (empresa ? ' · ' + empresa : ''),
      '📋 Motivo: ' + motivo
    ];
    if (contactField('email')) parts.push('✉️ ' + contactField('email'));
    if (contactField('telefono')) parts.push('📱 ' + contactField('telefono'));
    parts.push('', mensaje);
    const entries = Object.entries(cart);
    if (entries.length) {
      parts.push('', '*Productos:*');
      entries.forEach(([id, qty]) => {
        const product = byId.get(id);
        if (!product) return;
        parts.push('• ' + product.nombre + ' (' + (product.codigo || id) + ') × ' + qty);
      });
    }
    parts.push('', '_Solicito confirmación de precio, existencias y condiciones._');
    return parts.join('\n');
  }

  function setEmailStatus(text, isError) {
    const el = $('#email-status');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('is-error', !!isError);
    el.classList.toggle('is-ok', !isError && !!text);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const lines = buildMessageLines();
    if (output) output.value = lines.join('\n');

    const waLink = $('#whatsapp-message');
    const phone = String(cfg.whatsapp || '').replace(/\D/g, '');
    if (waLink && /^\d{8,15}$/.test(phone)) {
      waLink.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(buildWhatsAppText());
      waLink.hidden = false;
    }

    const emailLink = $('#email-message');
    if (emailLink && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.correo || '')) {
      emailLink.href = 'mailto:' + encodeURIComponent(cfg.correo)
        + '?subject=' + encodeURIComponent('Consulta comercial FEILI')
        + '&body=' + encodeURIComponent(output ? output.value : lines.join('\n'));
      emailLink.hidden = false;
    }

    formDirty = false;
    form.hidden = true;
    if (result) result.hidden = false;
    setEmailStatus('');
    const copyStatus = $('#copy-status');
    if (copyStatus) copyStatus.textContent = '';
    if (result) result.scrollIntoView({ block: 'start', behavior: root.classList.contains('motion-paused') ? 'auto' : 'smooth' });
  });

  const sendEmailBtn = $('#send-email-btn');
  if (sendEmailBtn) {
    sendEmailBtn.addEventListener('click', async () => {
      const to = cfg.correo || '';
      const body = output ? output.value : '';
      const endpoint = String(cfg.formEndpoint || '').trim();
      sendEmailBtn.disabled = true;
      setEmailStatus('Enviando consulta…');
      try {
        if (endpoint) {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              nombre: contactField('nombre'),
              empresa: contactField('empresa'),
              email: contactField('email'),
              telefono: contactField('telefono'),
              interes: contactField('interes'),
              mensaje: contactField('mensaje'),
              cuerpo: body,
              botcheck: ''
            })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok) {
            setEmailStatus('Consulta enviada correctamente. Te responderemos pronto.');
            sendEmailBtn.textContent = 'Enviado';
            return;
          }
          throw new Error(data.error || 'Error de envío');
        }
        // Sin endpoint PHP: abrir cliente de correo
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
          throw new Error('No hay correo de destino configurado.');
        }
        window.location.href = 'mailto:' + encodeURIComponent(to)
          + '?subject=' + encodeURIComponent('Consulta comercial FEILI')
          + '&body=' + encodeURIComponent(body);
        setEmailStatus('Se abrió tu cliente de correo con el mensaje listo.');
        sendEmailBtn.disabled = false;
      } catch (err) {
        setEmailStatus((err && err.message) ? err.message : 'No se pudo enviar. Intenta WhatsApp o copia el mensaje.', true);
        sendEmailBtn.disabled = false;
      }
    });
  }

  $('#copy-message')?.addEventListener('click', async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(output.value);
      else { output.focus(); output.select(); if (!document.execCommand('copy')) throw new Error(); }
      $('#copy-status').textContent = 'Mensaje copiado.';
    } catch {
      output.focus();
      output.select();
      $('#copy-status').textContent = 'El texto está seleccionado. Usa la opción de copiar de tu dispositivo.';
    }
  });

  $('#download-message')?.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([output.value], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solicitud-comercial-feili.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  $('#edit-message')?.addEventListener('click', () => {
    if (result) result.hidden = true;
    form.hidden = false;
    formDirty = true;
    if (sendEmailBtn) {
      sendEmailBtn.disabled = false;
      sendEmailBtn.innerHTML = '<svg class="icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="#i-chat"></use></svg> Enviar por correo';
    }
    setEmailStatus('');
    form.elements.nombre.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'start', behavior: root.classList.contains('motion-paused') ? 'auto' : 'smooth' });
  });
  } catch (err) { console.error('FEILI contact form:', err); }
  };
  boot();
})();

