import fs from 'node:fs';
import path from 'node:path';

// Repair the two authoring defects left in kimi's R21 layers: a duplicated
// clipPath id inside a single part, and a paint that references a gradient the
// layer no longer defines. Both are mechanical integrity faults, not art calls.
const role = process.argv[2];
const base = path.join('ai-workspace/workspace', role, 'r06-standard');
const gradientId = 'r20-crown-matte-volume';
const gradient = '<defs><linearGradient id="' + gradientId + '" x1="0" y1="0" x2="0.18" y2="1">'
  + '<stop offset="0" stop-color="#eee9f2"/><stop offset=".42" stop-color="#d9d2e6"/>'
  + '<stop offset=".74" stop-color="#c6bbd7"/><stop offset="1" stop-color="#b3aac8"/>'
  + '</linearGradient></defs>';

function svgFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) svgFiles(full, out);
    else if (entry.name.endsWith('.svg')) out.push(full);
  }
  return out;
}

const report = [];
for (const file of svgFiles(base)) {
  let text = fs.readFileSync(file, 'utf8');
  const original = text;
  const changes = [];

  // 1) duplicate ids: rename the second and later copy, re-pointing its own refs.
  const all = [...text.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const counts = {};
  for (const id of all) counts[id] = (counts[id] || 0) + 1;
  for (const [id, count] of Object.entries(counts)) {
    if (count < 2) continue;
    let occurrence = 0;
    const marks = [];
    let at = -1;
    while ((at = text.indexOf('id="' + id + '"', at + 1)) >= 0) {
      occurrence += 1;
      if (occurrence >= 2) marks.push(at);
    }
    // Walk backwards so earlier offsets stay valid.
    for (const mark of marks.reverse()) {
      const suffix = '-' + occurrence--;
      const head = text.slice(0, mark);
      const tail = text.slice(mark + ('id="' + id + '"').length);
      const renamedTailId = 'id="' + id + suffix + '"';
      // Every reference that follows this definition belongs to this copy.
      text = head + renamedTailId + tail.replaceAll('url(#' + id + ')', 'url(#' + id + suffix + ')');
      changes.push('dup ' + id + ' -> ' + id + suffix);
    }
  }

  // 2) unresolved references: restore the single missing matte gradient in place.
  const defined = new Set([...text.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const refs = [...new Set([...text.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)].map(m => m[1]))];
  const missing = refs.filter(r => !defined.has(r));
  if (missing.length) {
    if (missing.length === 1 && missing[0] === gradientId) {
      const rootEnd = text.indexOf('>', text.indexOf('<svg')) + 1;
      text = text.slice(0, rootEnd) + gradient + text.slice(rootEnd);
      changes.push('restored ' + gradientId);
    } else {
      throw new Error(file + ' has unresolved refs I cannot repair: ' + missing.join(','));
    }
  }

  if (text !== original) {
    fs.writeFileSync(file, text, 'utf8');
    report.push({file: path.relative(base, file).replaceAll('\\', '/'), changes});
  }
}

// Final verification across the whole role tree.
const problems = [];
for (const file of svgFiles(base)) {
  const text = fs.readFileSync(file, 'utf8');
  const all = [...text.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dupes = [...new Set(all.filter((x, i) => all.indexOf(x) !== i))];
  const defined = new Set(all);
  const missing = [...new Set([...text.matchAll(/(?:url\(#|href="#)([^)"\s]+)/g)].map(m => m[1]).filter(r => !defined.has(r)))];
  if (dupes.length || missing.length) problems.push(path.relative(base, file) + ' dup=' + dupes.length + ' missing=' + missing.length);
}
console.log(JSON.stringify({role, repaired: report.length, problems}, null, 1));
