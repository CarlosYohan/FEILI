# Arquitectura del sitio y siguiente fase

## Decisiones de arquitectura v1

Sitio HTML multipágina con CSS nativo y JavaScript sin dependencias. Esta elección responde al uso local de Windows 11 + Node.js, a la necesidad de bajo costo y a las posibles restricciones de acceso a servicios externos desde Cuba.

- Los enlaces son reales y cada página tiene su título y descripción.
- El contenido crítico no depende de una biblioteca de animación: si una función scroll-driven no es compatible, el sitio sigue navegable.
- La base de producto actual es una fotografía documental, no un inventario.
- Las preferencias de movimiento reducido están incorporadas.
- El formulario no finge conectividad; genera texto en el dispositivo del visitante.

## Siguiente fase recomendada

1. Validación de contenido público por FEILI.
2. Incorporación del Excel actualizado con códigos SKU y fotografías verificadas.
3. Definir qué partes del catálogo serán públicas y cuáles exclusivas de clientes.
4. Backend autenticado para gestionar disponibilidad, precios personalizados, clientes y versiones de cotizaciones. Historial por cliente con fecha y moneda.
5. Canal oficial verificado: correo transaccional o endpoint seguro; agregar protección anti-spam y consentimiento de datos personales.
6. Publicación, medición de conversión (sin introducir rastreadores no aprobados), pruebas móviles reales y validación de accesibilidad desde Cuba.

## Guía de rendimiento / accesibilidad

- Evitar incluir videos en autoplay o WebGL pesado como decoración de la página inicial.
- Mantener transformaciones y opacidad como principales propiedades animadas.
- Comprobar `prefers-reduced-motion`, navegación por teclado, zoom del navegador y tap targets.
- Mantener imágenes en formatos modernos y carga diferida.
- Revisar el catálogo si los productos superan varios miles; la versión 1 filtra 187 referencias en memoria sin problemas de complejidad.

## Consideración académica

El sitio es un **prototipo funcional aplicable** de la identidad de marca de FEILI. No sustituye el diagnóstico científico de percepción de marca ni la validación directiva de la identidad institucional, que deben documentarse por separado para el trabajo de diploma.
