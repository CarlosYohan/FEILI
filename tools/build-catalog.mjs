import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = existsSync(path.join(project, 'dist', 'data-productos.json')) ? path.join(project, 'dist') : project;
const read = name => readFile(path.join(root, name), 'utf8');
const write = (name, text) => writeFile(path.join(root, name), text, 'utf8');

const products = JSON.parse(await read('data-productos.json'));
if (!Array.isArray(products) || !products.every(p => p.id && p.nombre && p.categoria)) {
  throw new Error('Revisa los identificadores, nombres y categorías del catálogo.');
}

const groups = new Map();
for (const product of products) {
  if (!groups.has(product.categoria)) groups.set(product.categoria, []);
  groups.get(product.categoria).push(product);
}
function html(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
const references = n => n + (n === 1 ? ' referencia' : ' referencias');
const list = [];
for (const [name, items] of groups) {
  list.push('<details><summary>' + html(name) + ' · ' + items.length + '</summary><ul>');
  for (const item of items) {
    list.push('  <li>' + html(item.nombre) + ' <small>' + html(item.codigo || item.id) + '</small></li>');
  }
  list.push('</ul></details>');
}
const start = '<!-- indice-productos:inicio -->';
const end = '<!-- indice-productos:fin -->';
const [catalogue, home] = await Promise.all([read('catalogo.html'), read('index.html')]);
const first = catalogue.indexOf(start), last = catalogue.indexOf(end);
if (first < 0 || last <= first) throw new Error('Faltan los marcadores del índice en catalogo.html.');

const indexed = catalogue.slice(0, first + start.length) + '\n' + list.join('\n') + '\n' + catalogue.slice(last);
const categoryLabel = groups.size + (groups.size === 1 ? ' categoría' : ' categorías');
const summary = references(products.length) + ' · ' + categoryLabel;
const pages = indexed.replace(/(data-catalog-summary>)[^<]*/, (_, tag) => tag + summary)
  .replace(/(data-product-total>)[^<]*/, (_, tag) => tag + references(products.length));
const landing = home.replace(/(data-category-count="([^"]+)">)[^<]*/g,
  (_, tag, category) => tag + references(groups.get(category)?.length || 0))
  .replace(/(data-category-total>)[^<]*/, (_, tag) => tag + (groups.size === 1 ? 'Ver la ' : 'Ver las ') + categoryLabel);

await Promise.all([
  write('data-productos.js', 'window.FEILI_PRODUCTS = ' + JSON.stringify(products) + ';\n'),
  write('catalogo.html', pages),
  write('index.html', landing),
]);
console.log('Catálogo actualizado: ' + summary + '.');
