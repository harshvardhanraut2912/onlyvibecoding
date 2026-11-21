// Creates a real index.html for every app route so direct links
// (/customer, /service, /service/orders ...) work on any static server,
// not only on hosts with SPA rewrites.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../../demo/agarwal-business-center');
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');

const routes = [
  'customer',
  'customer/order',
  'customer/thanks',
  'service',
  ...['dashboard', 'orders', 'printers', 'pricing', 'customers', 'reports', 'settings'].map((t) => `service/${t}`)
];

for (const r of routes) {
  const dir = path.join(out, r);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}
console.log(`postbuild: wrote ${routes.length} route entry files`);
