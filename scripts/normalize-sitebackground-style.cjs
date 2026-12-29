const fs = require('fs');
const path = require('path');

const file = path.join(process.cwd(), 'app/components/SiteBackground.vue');
let t = fs.readFileSync(file, 'utf8');

const styleStart = t.indexOf('<style');
if (styleStart === -1) {
  console.log('no <style block found');
  process.exit(1);
}

const head = t.slice(0, styleStart);
const styleAndTail = t.slice(styleStart);

const styleEnd = styleAndTail.indexOf('</style>');
if (styleEnd === -1) {
  console.log('no </style> found');
  process.exit(1);
}

const styleBlock = styleAndTail.slice(0, styleEnd + '</style>'.length);
const tail = styleAndTail.slice(styleEnd + '</style>'.length);

const normalizedStyle = styleBlock.replace(/\r\r\r\n/g, '\n').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
const normalized = head + normalizedStyle + tail;

fs.writeFileSync(file, normalized, 'utf8');
console.log('normalized style block in SiteBackground.vue');
