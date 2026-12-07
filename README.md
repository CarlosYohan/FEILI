# FEILI · Sitio comercial 4.0

Web institucional en español para empresas que compran en Cuba o necesitan estudiar un pedido desde China. La edición de referencia del 19 de octubre de 2026 incluye 187 productos en 13 categorías.

## Abrir el sitio

Descomprime el ZIP completo y abre `index.html` en un navegador de escritorio. Conserva las carpetas junto a los HTML. Las fuentes, imágenes y funciones interactivas se cargan desde el propio sitio.

Para probarlo con un servidor local, ejecuta `npm start` con Node.js 20 o posterior y abre `http://localhost:5500`. Las herramientas incluidas usan las dependencias de Node.js. El ZIP reúne las páginas dentro de una sola carpeta. En el repositorio de alojamiento, las páginas públicas están en `dist/`. El servidor y el generador de catálogo reconocen ambas estructuras.

## Recorrido comercial

Los tres contenedores de la portada representan productos, soluciones y cómo comprar. Las acanaladuras y las puertas responden al desplazamiento y a la selección. Se puede navegar con teclado, pausar el movimiento o utilizar la preferencia de movimiento reducido del dispositivo.

El explorador recorre cuatro sectores. Ferretería utiliza un estudio de forma del manual, identificado en la propia escena. El visor opcional permite girar y ampliar un codo de PP-R sin escala. Las fichas comerciales usan las fotografías del catálogo. Para representar una pieza a escala en realidad aumentada se necesita un modelo autorizado del fabricante con medidas verificadas.

La guía reúne la necesidad, el contexto, las categorías y los requisitos del comprador. Su resumen se puede editar antes de trasladarlo al formulario. Las dos vías de suministro detallan los datos que se comprueban al consultar existencias en Cuba o al solicitar una cotización desde China. El ejemplo con la batería N40 permite seguir esas decisiones paso a paso.

## Editar el contenido

| Archivo o carpeta | Contenido |
| --- | --- |
| `index.html`, `explorar.js`, `guia.js` | Portada, sectores fotográficos y guía de consulta |
| `recorrido.css` y `recorrido.js` | Desplazamiento y ejemplo de compra N40 |
| `catalogo.html` y `app.js` | Búsqueda, filtros, fichas desplegables y lista de productos |
| `contacto.html`, `privacidad.html`, `config.js` | Preparación del mensaje, uso de datos y canales de atención |
| `nosotros.html` | Actividad comercial y atlas ilustrado de buque, terminal y almacén |
| `marca.css` y `styles.css` | Composición, colores, tipografía y adaptación a cada pantalla |
| `assets/brand/` y `assets/fonts/` | Logotipos originales, fuentes locales y licencias |
| `assets/editorial/`, `assets/escenas/`, `assets/sectores/` | Estudios visuales, visor y escenas logísticas |
| `data-productos.json` y `assets/products/` | Fuente estructurada y fotografías documentales del catálogo |

Después de editar el JSON, ejecuta `npm run build:catalogo`. El comando actualiza los datos del buscador, los recuentos de la portada y el índice de referencias disponible sin JavaScript. Conserva los identificadores de las referencias existentes para que sigan funcionando los enlaces y las listas guardadas.

## Consultas y entrega

Desde una ficha se puede indicar cantidad, añadir el producto a una lista o abrir una consulta sobre esa referencia. La lista se conserva en el navegador. El resumen de la guía pasa entre páginas de la misma pestaña. Al abrir la web desde un archivo local, la información viaja en el fragmento del enlace.

El formulario prepara un borrador en el dispositivo que se puede copiar o descargar como TXT. Para activar los enlaces de correo o WhatsApp, completa `config.js` con los datos oficiales de FEILI. El equipo comercial confirma existencias, condiciones de entrega, nacionalización y precio para cada solicitud.

## Identidad visual

El logotipo conserva su proporción y el eslogan aprobado aparece íntegro. La composición utiliza Roboto para la información comercial y Noto Serif Display en cursiva para los énfasis editoriales. El naranja FEILI `#EA6304` identifica acciones y el carbón `#262626` aporta contraste. Las líneas paralelas ocupan superficies libres de texto. Las carpetas de fuentes incluyen sus licencias. Las ilustraciones de la edición anterior y sus notas históricas se conservan en el proyecto.

## Hosting WIMS (producción)

- Catálogo: Google Sheets → CSV público → `api/catalogo.php` (ver `docs/CATALOGO_GOOGLE_SHEETS.md`).
- Archivo base de la hoja: `catalogo-productos.csv` (187 productos).
- Formulario: `api/enviar-consulta.php` + PHPMailer SMTP (ver `docs/CORREO_WIMS_PHP.md`).
- WhatsApp: enlace `wa.me` al +53 5244 9936 (sin API de pago).
- Configuración pública: `config.js`. Credenciales SMTP: `api/config-correo.php`.
