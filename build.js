// Genera dist/index.html reemplazando los marcadores por variables de entorno.
// Variables: SUPABASE_URL, SUPABASE_KEY (del entorno o del archivo .env).
const fs = require('fs');
if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}
const vars = ['SUPABASE_URL', 'SUPABASE_KEY'];
const missing = vars.filter(v => !process.env[v]);
if (missing.length) { console.error('Faltan variables: ' + missing.join(', ')); process.exit(1); }
let html = fs.readFileSync('index.html', 'utf8');
for (const v of vars) html = html.split('%%' + v + '%%').join(process.env[v]);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', html);
console.log('OK -> dist/index.html');
