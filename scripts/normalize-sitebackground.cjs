const fs = require('fs');
const path = require('path');

const file = path.join(process.cwd(), 'app/components/SiteBackground.vue');
let t = fs.readFileSync(file, 'utf8');

if (!t.includes('\r\r\r\n')) {
  console.log('no normalization needed');
  process.exit(0);
}

const normalized = t.replace(/\r\r\r\n/g, '\n');
fs.writeFileSync(file, normalized, 'utf8');
console.log('normalized SiteBackground.vue');
