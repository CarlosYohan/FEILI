# Catálogo FEILI · Google Sheets (control total)

## Tu hoja

https://docs.google.com/spreadsheets/d/1nmQ1cC9-pgXANKJHUHuwYHJrVb7T1Hswj7zEQJT8Kq8/edit

El sitio la lee a través de `api/catalogo.php` (mismo dominio → sin CORS).

**Única fuente de verdad:** la hoja de Google. Si está vacía o no se puede leer, el catálogo público queda **vacío** (no se usan archivos locales de productos).

## Estructura de la fila 1 (encabezados exactos)

| Columna | Obligatorio | Qué controla | Ejemplo |
|---------|-------------|--------------|---------|
| **id** | Sí | Identificador único del producto | `P02-02` |
| **nombre** | Sí | Título en tarjeta y ficha | `Batería 12 V / 40 Ah` |
| **categoria** | Recomendado | Filtro del catálogo | `Ferretería` |
| **codigo** | No | Código comercial | `N40` |
| **descripcion** | No | Texto en la ficha de producto | `Batería de arranque…` |
| **imagen** | Recomendado | Ruta de la foto en el hosting | `assets/products/p02-02.webp` |
| **precio** | No | Precio de referencia (si vacío, no se muestra) | `12.50` |
| **moneda** | No | Moneda del precio | `USD` |
| **unidad** | No | Unidad de venta | `unidad`, `caja`, `metro` |
| **disponible** | No | `consultar` · `si` · `no` | `consultar` |
| **destacado** | No | `si` / `no` → portada | `si` |
| **paginaFuente** | No | Página del catálogo impreso | `2` |
| **activo** | No | `si` / `no` → si es `no`, **no aparece** en la web | `si` |
| **notas** | No | Solo uso interno (no se muestra) | `Revisar stock` |

## Cómo cargar los 187 productos actuales

1. Abre la hoja (enlace de arriba).
2. Archivo → Importar → Subir → elige **`catalogo-productos.csv`** del proyecto.
3. “Reemplazar hoja actual” / “Insertar nuevas filas”.
4. Comparte la hoja: **Cualquiera con el enlace → Lector** (necesario para que el servidor lea el CSV).

También puedes copiar/pegar la fila de encabezados y las filas del CSV a mano.

## Añadir un producto nuevo

1. Sube la foto por FTP a `assets/products/mi-foto.webp`.
2. Añade una **fila nueva** en la hoja:

| id | nombre | categoria | codigo | descripcion | imagen | precio | moneda | unidad | disponible | destacado | paginaFuente | activo | notas |
|----|--------|-----------|--------|-------------|--------|--------|--------|--------|------------|-----------|--------------|--------|-------|
| P99-01 | Tornillo hexagonal M8 | Ferretería | TOR-M8 | Tornillo de acero… | assets/products/tornillo-m8.webp | 0.35 | USD | unidad | consultar | no | 99 | si | |

3. Guarda. En 1–2 minutos (caché del proxy) el catálogo lo mostrará con la misma tarjeta y ficha que el resto.
4. Si no aparece, borra la caché del servidor o espera `cache_seconds` (ahora 30 s) en `api/config-catalogo.php`.

## Editar un producto existente

Cambia cualquier celda de su fila (nombre, precio, foto, descripción…).  
Al recargar el catálogo en el navegador (tras la caché), se actualiza.

## Desactivar sin borrar

Pon **activo = no**. El producto deja de listarse, pero permanece en la hoja.

## Imágenes

- Rutas relativas al sitio: `assets/products/archivo.webp`
- También puedes usar una URL absoluta `https://…` si la foto está en otro sitio.
- El archivo de imagen debe existir en el hosting (o la URL debe ser pública).

## Precio

- Si **precio** está vacío → no se muestra precio en la web.
- Si tiene valor → se muestra como **precio de referencia (a confirmar)** en tarjeta y ficha.
- Sigue siendo una consulta comercial: el formulario no cobra.

## Archivos del proyecto

| Archivo | Rol |
|---------|-----|
| `catalogo-productos.csv` | Exportación actual (187 filas) para importar a Sheets |
| `catalogo-plantilla-ejemplo.csv` | Una fila de ejemplo |
| `api/config-catalogo.php` | URL de exportación de tu hoja |
| `api/catalogo.php` | Proxy PHP → JSON |
| `products-loader.js` | El navegador pide el catálogo y rellena el listado |
| `data-productos.js` | Respaldo si falla la red / la hoja |

## URL técnica que usa el servidor

```
https://docs.google.com/spreadsheets/d/1nmQ1cC9-pgXANKJHUHuwYHJrVb7T1Hswj7zEQJT8Kq8/export?format=csv&gid=0
```

(`gid=0` = primera pestaña. Si usas otra pestaña, cambia el gid.)
