import fs from 'node:fs';
import path from 'node:path';

const p = path.join(process.cwd(), 'app/data/jayStory.ts');
let t = fs.readFileSync(p, 'utf8');

const bad1 = "    heading: 'Here are a few systems I've built.',\n    dialogue: \"Here are a few systems I've built.\",";
const good1 = "    heading: \"Here are a few systems I have built.\",\n    dialogue: \"Here are a few systems I have built.\",";

if (t.includes(bad1)) {
  t = t.split(bad1).join(good1);
  fs.writeFileSync(p, t, 'utf8');
  console.log('patched lines 137-138 in app/data/jayStory.ts');
} else {
  console.log('no exact bad block found; aborting patch');
  process.exit(1);
}
