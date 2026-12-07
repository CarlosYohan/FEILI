/* Guía local de consulta. Cada elección describe un requisito del comprador. */
(() => {
  'use strict';
  const panel = document.getElementById('guia-cuerpo');
  if (!panel) return;
  const acciones = document.getElementById('guia-acciones');
  const atras = document.getElementById('guia-atras'), sigue = document.getElementById('guia-sigue');
  const planes = [
    {nombre:'Equipar un negocio', pregunta:'¿Qué espacio vas a equipar?', perfiles:['Hotel','Restaurante','Comercio','Oficina','Otro espacio'], categorias:['Hostelería','Textil','Útiles del hogar','Material de oficina','Eléctrico']},
    {nombre:'Construir o remodelar', pregunta:'¿En qué parte de la obra?', perfiles:['Instalación de agua','Instalación eléctrica','Acabados','Varios trabajos'], categorias:['Ferretería','Grifería','Eléctrico','Herramientas','Medios de protección']},
    {nombre:'Buscar un producto', pregunta:'¿Qué dato tienes de la pieza?', perfiles:['Nombre','Código o modelo','Uso previsto'], categorias:[]},
    {nombre:'Resolver una necesidad energética', pregunta:'¿Para qué se utilizará?', perfiles:['Respaldo de un negocio','Instalación fotovoltaica','Alimentación de equipos','Otro uso'], categorias:['Energía fotovoltaica','Eléctrico','Accesorios']},
    {nombre:'Pedir desde China', pregunta:'¿Qué necesitas estudiar en origen?', perfiles:['Una referencia concreta','Un volumen de compra','Una especificación a medida'], categorias:[]},
    {nombre:'Otra necesidad', pregunta:'¿En qué etapa está tu compra?', perfiles:['Estoy definiendo el producto','Quiero comparar alternativas','Ya tengo una especificación'], categorias:[]}
  ];
  const disponibles = [...new Set((window.FEILI_PRODUCTS || []).map(p => p.categoria))].sort((a,b)=>a.localeCompare(b,'es'));
  const estado = {plan:-1, perfil:'', categorias:[], producto:'', cantidad:'', notas:''};
  const titulos = ['¿Por dónde quieres empezar?','','¿Qué categorías quieres consultar?','¿Qué debe saber el equipo?','Tu solicitud está preparada.'];
  let paso = 0;
  const el = (nombre, texto, clase) => {
    const nodo = document.createElement(nombre);
    if (texto) nodo.textContent = texto;
    if (clase) nodo.className = clase;
    return nodo;
  };
  function eleccion(texto, elegida, varios, actuar) {
    const boton = el('button', texto, 'guia-op' + (varios ? ' multiple' : ''));
    boton.type = 'button';
    boton.setAttribute('aria-pressed',String(elegida));
    boton.addEventListener('click',()=>{actuar(); dibujar(false,texto);});
    return boton;
  }
  function campo(clave, nombre, ejemplo, maximo) {
    const label = el('label', nombre, 'field');
    const input = el(clave === 'notas' ? 'textarea' : 'input');
    input.maxLength = maximo;
    if (clave === 'notas') input.rows = 3;
    input.value = estado[clave];
    input.placeholder = ejemplo;
    input.addEventListener('input',()=>{estado[clave] = input.value;});
    label.append(input);
    return label;
  }
  function resumen() {
    const plan = planes[estado.plan];
    return [
      'Necesidad: ' + plan.nombre, 'Contexto: ' + estado.perfil,
      estado.categorias.length && 'Categorías: ' + estado.categorias.join(', '),
      estado.producto.trim() && 'Producto o referencia: ' + estado.producto.trim(),
      estado.cantidad.trim() && 'Cantidad y unidad: ' + estado.cantidad.trim(),
      estado.notas.trim() && 'Requisitos: ' + estado.notas.trim()
    ].filter(Boolean).join('\n');
  }
  function prepararEnlace(texto) {
    const plan = planes[estado.plan];
    const interes = plan.nombre === 'Pedir desde China' ? 'Pedido desde China' : 'Productos del catálogo';
    const url = new URL('contacto.html',location.href);
    url.searchParams.set('interes',interes);
    const token = Date.now().toString(36);
    let enSesion = false;
    if (location.protocol !== 'file:') {
      try {
        sessionStorage.setItem('feili-guia-actual',JSON.stringify({token,texto}));
        enSesion = true;
      } catch { /* El fragmento conserva la consulta cuando no hay almacenamiento. */ }
    }
    const fragmento = new URLSearchParams(enSesion ? {guia:token} : {resumen:texto});
    url.hash = fragmento.toString();
    return url.href;
  }
  function dibujar(enfocar = true, opcion = '') {
    const plan = planes[estado.plan];
    const titulo = el('h3', paso === 1 ? plan.pregunta : titulos[paso]);
    titulo.tabIndex = -1;
    panel.replaceChildren(titulo);
    document.getElementById('guia-paso').textContent = paso < 4 ? 'Paso ' + (paso + 1) + ' de 4' : 'Resumen';
    acciones.hidden = false;
    atras.hidden = paso === 0;
    sigue.hidden = paso === 4;
    sigue.disabled = (paso === 0 && !plan) || (paso === 1 && !estado.perfil);
    sigue.textContent = paso === 3 ? 'Revisar mi resumen' : 'Continuar';
    if (paso < 3) {
      const opciones = el('div', '', 'guia-opciones');
      if (paso === 0) planes.forEach((p,i)=>opciones.append(eleccion(p.nombre,estado.plan===i,false,()=>{
        if (estado.plan !== i) {estado.plan=i; estado.perfil=''; estado.categorias=[];}
      })));
      if (paso === 1) plan.perfiles.forEach(perfil=>opciones.append(eleccion(perfil,estado.perfil===perfil,false,()=>{estado.perfil=perfil;})));
      if (paso === 2) {
        panel.append(el('p','Puedes elegir varias o continuar si aún no conoces la categoría.','guia-pista'));
        const categorias = plan.categorias.length ? plan.categorias.filter(c=>disponibles.includes(c)) : disponibles;
        categorias.forEach(cat=>opciones.append(eleccion(cat,estado.categorias.includes(cat),true,()=>{
          estado.categorias = estado.categorias.includes(cat) ? estado.categorias.filter(x=>x!==cat) : [...estado.categorias,cat];
        })));
      }
      panel.append(opciones);
    } else if (paso === 3) {
      const campos = el('div','','guia-notas');
      campos.append(campo('producto','Producto o referencia','Nombre o código, si lo tienes',120),campo('cantidad','Cantidad y unidad','Por ejemplo, 24 unidades',75),campo('notas','Requisitos u observaciones','Medidas, compatibilidad, destino o condiciones de uso',800));
      panel.append(campos);
    } else {
      const texto = resumen();
      const bloque = el('p', texto, 'guia-resumen');
      const contacto = el('a','Usar este resumen en Contacto','button button-orange');
      contacto.href = prepararEnlace(texto);
      panel.append(bloque,contacto);
      atras.textContent = 'Editar los detalles';
      document.dispatchEvent(new Event('feili-enlaces-nuevos'));
    }
    if (paso !== 4) atras.textContent = 'Anterior';
    if (enfocar) {
      titulo.focus({preventScroll:true});
      const top = titulo.getBoundingClientRect().top;
      const header = document.querySelector('.site-header');
      if (top < (header?.getBoundingClientRect().bottom || 0) + 8 || top > window.innerHeight * .78) {
        titulo.scrollIntoView({block:'start'});
      }
    }
    if (opcion) [...panel.querySelectorAll('.guia-op')].find(b=>b.textContent===opcion)?.focus({preventScroll:true});
  }
  atras.addEventListener('click',()=>{if(paso>0){paso--;dibujar();}});
  sigue.addEventListener('click',()=>{if(paso<4 && !sigue.disabled){paso++;dibujar();}});
  dibujar(false);
})();
