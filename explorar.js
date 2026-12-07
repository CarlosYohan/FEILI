/* Los enlaces conservan su destino comercial cuando no se ejecuta JavaScript. */
(() => {
  'use strict';
  const portada = document.querySelector('.portada');
  if (!portada) return;
  const $ = selector => document.querySelector(selector);

  // La misma navegación por teclado sirve para los accesos y el índice de sectores.
  function activarIndice(contenedor, panel, seleccionar) {
    const tabs = Array.from(contenedor.querySelectorAll('a'));
    const id = panel.id;
    contenedor.setAttribute('role', 'tablist');
    if (contenedor.classList.contains('selector-sectores')) contenedor.setAttribute('aria-orientation','vertical');
    panel.setAttribute('role', 'tabpanel');
    function mostrar(i, iniciado) {
      tabs.forEach((tab, n) => {
        tab.setAttribute('aria-selected', String(n === i));
        tab.tabIndex = n === i ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tabs[i].id);
      seleccionar(tabs[i], iniciado);
    }
    tabs.forEach((tab, i) => {
      tab.id = id + '-opcion-' + (i + 1);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', id);
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        mostrar(i, true);
      });
      tab.addEventListener('keydown', event => {
        const destinos = {ArrowRight:(i + 1) % tabs.length, ArrowLeft:(i + tabs.length - 1) % tabs.length, Home:0, End:tabs.length - 1};
        if (contenedor.classList.contains('selector-sectores')) {
          destinos.ArrowDown = destinos.ArrowRight;
          destinos.ArrowUp = destinos.ArrowLeft;
        }
        if (event.key === ' ') { event.preventDefault(); mostrar(i, true); return; }
        if (!(event.key in destinos)) return;
        event.preventDefault();
        const siguiente = destinos[event.key];
        tabs[siguiente].focus();
        mostrar(siguiente, true);
      });
    });
    mostrar(0, false);
  }

  const accesos = {
    productos:['Encuentra una referencia por sector, nombre o código.', 'Explorar sectores', '#categorias'],
    soluciones:['Describe el uso, las cantidades y los requisitos de tu negocio.', 'Abrir la guía de necesidades', '#soluciones'],
    comprar:['Consulta existencias en Cuba o plantea un pedido desde China.', 'Ver las dos vías de compra', '#vias']
  };
  activarIndice($('.puerto-tabs'), $('#puerto-panel'), (tab, iniciado) => {
    const key = tab.dataset.puerto;
    portada.dataset.puerto = key;
    portada.classList.toggle('puerto-abierto', iniciado);
    const [texto, titulo, destino] = accesos[key];
    $('#puerto-descripcion').textContent = texto;
    $('#puerto-enlace').textContent = titulo;
    $('#puerto-enlace').href = destino;
  });
  const arte = $('.cargas-hero');
  arte.addEventListener('click', event => {
    const carga = event.target.closest('[data-carga]');
    if (!carga) return;
    const tab = $('.puerto-tab[data-puerto="' + carga.dataset.destino + '"]');
    tab.focus({preventScroll:true});
    tab.click();
  });

  const catalogo = Array.isArray(window.FEILI_PRODUCTS) ? window.FEILI_PRODUCTS : [];
  const muestras = {
    energia:{categoria:'Energía fotovoltaica', nombre:'Panel Solar Bifacial 620W', origen:'Disponibilidad · 23 nov. 2026', src:'assets/editorial/codo.webp', alt:'Panel solar bifacial de 620 W', codigo:'SM-620W'},
    ferreteria:{categoria:'Ferretería', nombre:'Codo de PP-R', origen:'Estudio de forma · Manual FEILI', src:'assets/editorial/codo.webp', alt:'Estudio de un codo de PP-R verde con dos bocas de conexión'},
    hosteleria:{categoria:'Hostelería', id:'P25-02'},
    neumaticos:{categoria:'Neumáticos', id:'P36-05'}
  };
  const imagen = $('#sector-imagen'), superficie = $('.foto-sector'), canvas = $('#modelo-codo'), panel3d = $('#panel-solar-3d');
  const detalle = $('#ver-detalle'), boton3D = $('#ver-modelo'), controles = $('#controles-modelo'), nota = $('#aviso-modelo');
  let carga, cargaPanel, modelo, selector = '', solicitud = 0, abriendo = false;
  function anunciar(texto) {
    nota.textContent = texto;
    nota.hidden = !texto;
  }
  function volverAFoto() {
    solicitud++;
    abriendo = false;
    if (modelo) modelo.destruir();
    modelo = null;
    imagen.hidden = false;
    canvas.hidden = true;
    if (panel3d) panel3d.hidden = true;
    controles.hidden = true;
    detalle.hidden = false;
    boton3D.setAttribute('aria-pressed', 'false');
    boton3D.textContent = 'Examinar en 3D';
    detalle.setAttribute('aria-pressed', 'false');
    detalle.textContent = 'Ver detalle';
    superficie.classList.remove('detalle');
    anunciar('');
  }
  activarIndice($('.selector-sectores'), $('#sector-panel'), tab => {
    selector = tab.dataset.sector;
    volverAFoto();
    const ficha = muestras[selector], real = catalogo.find(p => p.id === ficha.id || (ficha.codigo && p.codigo === ficha.codigo));
    const nombre = real?.nombre || ficha.nombre || ficha.categoria;
    const foto = real?.imagen || ficha.src;
    superficie.dataset.muestra = selector;
    if (selector === 'energia') {
      imagen.style.opacity = '0';
      imagen.alt = ficha.alt || nombre;
    } else {
      imagen.style.opacity = '';
      if (foto && imagen.getAttribute('src') !== foto) imagen.src = foto;
      imagen.alt = ficha.alt || nombre;
    }
    $('#sector-pieza').textContent = nombre;
    $('#sector-origen').textContent = ficha.origen || ('Fotografía del catálogo · ' + (real?.codigo || real?.id || ficha.categoria));
    const ir = $('#sector-link');
    ir.textContent = 'Ver ' + ficha.categoria.toLocaleLowerCase('es');
    ir.href = tab.href;
    boton3D.hidden = !(selector === 'ferreteria' || selector === 'energia');
    if (selector === 'energia' && !modelo) {
      // Auto-cargar el panel 3D como vista principal
      setTimeout(() => { if (selector === 'energia' && !modelo) boton3D.click(); }, 120);
    }
  });
  detalle.addEventListener('click', () => {
    const activo = superficie.classList.toggle('detalle');
    detalle.setAttribute('aria-pressed', String(activo));
    detalle.textContent = activo ? 'Ver conjunto' : 'Ver detalle';
  });

  function cargarMotorCodo() {
    if (!carga) {
      carga = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/editorial/estudio-codo.js';
        script.onload = resolve;
        script.onerror = () => { script.remove(); carga = null; reject(new Error('Carga del modelo')); };
        document.head.append(script);
      });
    }
    return carga;
  }
  function cargarMotorPanel() {
    if (!cargaPanel) {
      cargaPanel = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/editorial/estudio-panel.js';
        script.onload = resolve;
        script.onerror = () => { script.remove(); cargaPanel = null; reject(new Error('Carga del panel')); };
        document.head.append(script);
      });
    }
    return cargaPanel;
  }
  boton3D.addEventListener('click', async () => {
    if (modelo || abriendo) { volverAFoto(); return; }
    const actual = ++solicitud;
    abriendo = true;
    boton3D.textContent = 'Volver a la fotografía';
    anunciar(selector === 'energia' ? 'Cargando el modelo 3D del panel…' : 'Cargando el estudio de forma…');
    try {
      if (selector === 'energia') {
        await cargarMotorPanel();
        if (actual !== solicitud) return;
        if (panel3d) {
          panel3d.hidden = false;
          modelo = window.prepararPanelSolarFEILI(panel3d);
        }
        imagen.hidden = true;
        detalle.hidden = true;
        controles.hidden = false;
        boton3D.setAttribute('aria-pressed','true');
        anunciar('Panel bifacial 620 W. Arrastra horizontalmente para rotar o usa los controles.');
      } else {
        await cargarMotorCodo();
        if (actual !== solicitud) return;
        canvas.hidden = false;
        modelo = window.prepararEstudioFEILI(canvas);
        imagen.hidden = true;
        detalle.hidden = true;
        controles.hidden = false;
        boton3D.setAttribute('aria-pressed','true');
        anunciar('Modelo ilustrativo sin escala. Gira la pieza con los controles o arrástrala en horizontal.');
      }
    } catch {
      if (actual !== solicitud) return;
      volverAFoto();
      anunciar('El visor 3D no está disponible en este navegador. Puedes ampliar la fotografía con «Ver detalle».');
    } finally {
      if (actual === solicitud) abriendo = false;
    }
  });
  canvas.addEventListener('feili-modelo-error', () => {
    volverAFoto();
    anunciar('La vista 3D se ha cerrado. La fotografía sigue disponible.');
  });
  controles.addEventListener('click', event => {
    const accion = event.target.closest('[data-modelo]')?.dataset.modelo;
    if (!accion || !modelo) return;
    const operar = {izquierda:()=>modelo.girar(-18),derecha:()=>modelo.girar(18),menos:()=>modelo.acercar?.(-1),mas:()=>modelo.acercar?.(1),inicio:()=>modelo.restablecer()};
    operar[accion]?.();
  });
  window.addEventListener('pagehide', volverAFoto);
})();
