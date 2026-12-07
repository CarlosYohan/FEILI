# FEILI Esencial 2.1 — Memoria de integración vectorial

## Objetivo
Incorporar los elementos gráficos suministrados por FEILI sin perder la limpieza de la propuesta Esencial. Se conservaron los trazados SVG originales, se separaron como recursos reutilizables y se adaptó el color naranja al sistema editorial del sitio.

## Criterios de selección
- Una sola ilustración destacada por escena; sin collage de objetos.
- Escala y espacio negativo como principios de jerarquía.
- Movimiento de baja amplitud; transición entre imágenes en lugar de animar cada detalle.
- Sin bibliotecas externas, fotografías externas ni recursos en CDN.
- Respeto al movimiento reducido del sistema y al control de pausa de la web.

## Elementos usados

| Página | Lugar | SVG de origen | Función |
|---|---|---|---|
| Inicio | Hero | Barco portacontenedores | Contexto del comercio internacional |
| Inicio | Productos en Cuba | Contenedor | Referencias físicas de productos |
| Inicio | Pedidos desde China | Caja abierta | Alternativas de suministro |
| Inicio | Galería editorial | Almacén / grúa / montacargas | Tres contextos operativos, uno a la vez |
| Nosotros | Contexto empresarial | Camión portacontenedores | Ilustración conceptual del suministro |
| Catálogo | Cabecera | Pallet cargado | Preparación de mercancía |
| Contacto | Cabecera | Caja cerrada | Solicitud de productos |

Los vectores adicionales del pallet y demás cajas siguen en `assets/vectoriales` para aplicaciones futuras sin saturar la interfaz.

**Exclusión expresa:** el avión de carga no se ha integrado ni está incluido como recurso exportado.

## Limitaciones y publicación
Las escenas son **representaciones conceptuales**, no fotografías de instalaciones ni pruebas de propiedad, flota o infraestructura. El catálogo conserva 187 referencias de la edición 19/10/2026 y requiere validación de existencias y precios. Los permisos de uso de los materiales aportados deben verificarse antes de publicar. No hay backend ni envío automático de formularios.

## Cambios técnicos
- `feili-vectors.css`: recursos gráficos, paleta y breakpoints.
- `feili-vectors.js`: alternancia de tres vistas, 9 segundos por vista solo cuando está visible y sin movimiento reducido; interacción manual mediante botones.
- 10 SVG optimizados, con trazados derivados de los HTML del usuario (sin avión).
- HTML de Inicio, Nosotros, Catálogo y Contacto actualizado, sin alterar las funciones de cotización.
- Sin dependencias JavaScript añadidas ni peticiones externas por gráficos.

## Comprobaciones
Se probaron tamaños de 390, 768 y 1440 px en navegador aislado mediante recursos embebidos. No se observaron desbordamientos horizontales ni errores del controlador vectorial. La alternancia manual 1→2→3 y `aria-pressed` funcionan. El catálogo mantiene 187 productos, el buscador filtra y la solicitud de cotización soporta cantidades de tres dígitos. Para puesta en producción se requiere prueba final del sitio desplegado, conectividad real, derechos de uso y validaciones comerciales.
