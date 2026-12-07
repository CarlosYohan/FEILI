# FEILI — Propuesta web «Esencial» (v2.0)

## Propósito
Esta es una **segunda dirección visual completa**, alternativa a la v1.4, no una corrección incremental. Está diseñada para comunicar la actividad comercial real de FEILI, mantener una experiencia empresarial profesional y evitar el ruido visual de ilustraciones logísticas demasiado literales.

## Idea rectora
**La actividad de FEILI es el mensaje. La gráfica debe facilitar su lectura, no reemplazarla.**

## Decisiones por elemento

| Elemento | Decisión | Justificación |
|---|---|---|
| Navegación | Barra compacta, logotipo real y una acción principal | Reconocimiento de marca y orientación inmediata |
| Portada | Titular editorial y explicación comercial breve | La propuesta de valor se comprende antes de entrar al catálogo |
| Gráfica principal | **Una única pieza industrial vectorial**, inspirada en un contenedor | Expresa comercio y logística sin dibujar un puerto ficticio ni atribuir activos a FEILI |
| Movimiento | Desplazamiento muy leve del objeto; trazo de ruta animado | Profundidad y vida sin distracciones ni componentes pesados |
| Modelo de trabajo | Dos áreas: referencias comerciales en Cuba / pedidos gestionados desde China | Presenta con precisión las capacidades conocidas de FEILI |
| Categorías | Listado editorial en lugar de mosaicos ilustrados | Evita saturación, facilita escaneo y funciona en móvil |
| Proceso | Tres pasos claros, sin prometer logística ni entrega no verificada | Informa mejor al potencial cliente empresarial |
| Catálogo | 187 referencias con fotos documentales, filtros y cotizaciones | Conserva la funcionalidad y los avisos de vigencia |
| Cierre | Llamado a la consulta en bloque naranja | Reconocimiento de marca y conversión B2B |
| Sobre nosotros | Narrativa institucional y cuatro principios de trabajo | Autoridad profesional sin afirmaciones grandilocuentes |
| Contacto | Formulario de solicitud de cotización, no tienda | Mantiene la expectativa comercial correcta |

## Sistema visual
- **Naranja principal** y acentos cálidos derivados del logotipo compartido.
- Fondo de **blanco cálido** (`#f7f6f2`), texto **carbón** (`#202723`) y bloque narrativo oscuro (`#222a25`).
- Tipografía sans de sistema para información y titulares; serif itálica para acentos, nunca como adorno excesivo.
- Sin fotografías externas, mapas, banderas, iconos de stock, símbolos flotantes repetidos ni efectos 3D exagerados.
- El logotipo FEILI se mantiene a partir del archivo original suministrado.

## Movimiento y accesibilidad
- Movimiento limitado a elementos `transform`, desplazamiento de trazo SVG, líneas de progreso y transiciones de interacción.
- Preferencias `prefers-reduced-motion` respetadas; control de pausa incluido.
- No se modifica la velocidad normal de scroll ni se introduce scroll-jacking.
- En móvil se simplifica el layout y el protagonismo recae sobre el texto.

## Aplicación comercial y limitaciones
- Los precios y existencias del PDF del 19/10/2026 **no se publican como actuales**.
- Las fotografías de producto son **referencia documental** y sus permisos deben verificarse antes de la publicación.
- El formulario prepara un mensaje en el navegador; no hay backend ni envío automático sin datos de contacto válidos.
- La política de privacidad es provisional y requiere confirmación de responsable, contacto y tratamiento aplicable.
- El alcance de cualquier garantía, plazo, marca y servicio requiere datos confirmados.

## Comprobaciones de esta entrega
- Vistas de escritorio de 1440 px y móvil de 390 px revisadas, sin desbordamiento horizontal.
- El catálogo carga 187 referencias y muestra 24 inicialmente; los filtros, la búsqueda, el diálogo y las cantidades se probaron.
- El formulario genera el mensaje y el menú móvil se abre correctamente.
- No se detectaron errores de JavaScript en las pruebas locales aisladas.

## Uso
`npm start` con Node.js 20+ en la carpeta principal. Después abrir `http://localhost:5500`.

**Estado:** propuesta funcional de diseño, pendiente de validación empresarial y pruebas en dispositivos reales antes del lanzamiento.
