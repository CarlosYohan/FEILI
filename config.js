/* ============================================================
   FEILI · Configuración publicable
   ============================================================ */
window.FEILI_CONFIG = {
  correo: 'carlosymidominio@gmail.com',
  whatsapp: '5352449936',
  telefonoTexto: '+53 5244 9936',
  sitio: '',

  /* Única fuente del catálogo en producción (Workers / estático / WIMS) */
  sheetsCsvUrl: 'https://docs.google.com/spreadsheets/d/1nmQ1cC9-pgXANKJHUHuwYHJrVb7T1Hswj7zEQJT8Kq8/export?format=csv&gid=0',

  /* Solo útil si el hosting ejecuta PHP (WIMS). En Cloudflare Workers se ignora si falla. */
  catalogCsvUrl: 'api/catalogo.php',

  formEndpoint: 'api/enviar-consulta.php'
};
