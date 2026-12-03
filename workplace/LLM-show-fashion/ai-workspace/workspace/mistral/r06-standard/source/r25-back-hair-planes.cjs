// R25: retained R24 outlines, original broad turn planes instead of long parallel sheen.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const standard = path.resolve(__dirname, '..');
const fashion = path.resolve(standard, '../../../..');
const retained = path.join(fashion, 'ai-workspace/runtime/review-rounds/round-84/assets/ai/mistral/v-2ccbfb3a77b509e4');
const input = fs.readFileSync(path.join(retained, 'parts/back-hair.svg'), 'utf8');
function span(s, start) {
  const re = /<g\b[^>]*>|<\/g>/g; re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(s))) { depth += m[0].startsWith('</') ? -1 : 1; if (!depth) return [start, re.lastIndex]; }
  throw new Error('Unbalanced group');
}
function replaceGroup(s, needle, change) {
  const start = s.indexOf(needle); if (start < 0) throw new Error('Missing ' + needle);
  const [a, b] = span(s, start); return s.slice(0, a) + change(s.slice(a, b)) + s.slice(b);
}
const painted = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
let art = input;
// The original nape footprint remains the clip: no new boundary or body overlap.
const nape = input.match(/<g id="hair-refit-mistral-finish-rear-shape"><path d="([^"]+)"/)[1];
const underpaint = `<g data-component="r25-nape-broad-s-turns"><defs><clipPath id="r25-retained-nape"><path d="${nape}"/></clipPath><linearGradient id="r25-nape-copper" gradientUnits="userSpaceOnUse" x1="62" y1="64" x2="55" y2="106"><stop stop-color="#cd7955"/><stop offset=".5" stop-color="#bd5948"/><stop offset="1" stop-color="#a94041"/></linearGradient></defs><g clip-path="url(#r25-retained-nape)">
${painted('M66 51C67 64 62 73 57 83C52 94 53 101 50 108C44 110 37 105 37 100C38 90 45 85 48 76C52 66 56 58 58 50Z','url(#r25-nape-copper)')}
${painted('M65 57C67 72 60 79 57 89C55 97 57 103 54 109L48 110C52 102 49 98 51 91C54 78 61 71 65 57Z','#863b3e',.75)}
${painted('M72 55C72 68 69 76 65 86C61 96 63 101 62 105L58 106C57 101 58 94 61 88C65 78 69 70 72 55Z','#e38359',.7)}
${painted('M75 58C72 72 73 80 78 90C81 96 82 99 82 101L86 98C87 92 82 86 80 80C77 73 77 65 79 58Z','#963d3d',.78)}
${painted('M75 73C76 81 80 88 81 94C82 97 80 99 78 101C81 95 76 88 73 83C71 79 72 76 75 73Z','#d67351',.8)}
${painted('M57 91C54 96 55 101 53 104C55 101 53 98 56 94Z','#ed9566',.66)}
${painted('M63 88C60 94 61 98 60 102C60 98 59 96 61 91Z','#f0a06c',.44)}
${painted('M51 85C48 91 45 94 44 100C44 96 46 92 48 89Z','#e09061',.62)}
${painted('M49 91C46 97 46 101 45 103C45 100 44 99 46 95Z','#963b3d',.62)}
${painted('M55 91C53 97 53 103 52 106C52 102 51 99 53 95Z','#f3a36c',.5)}
${painted('M57 97C56 101 56 104 55 106C55 103 55 100 57 97Z','#963d3e',.6)}
${painted('M66 84C63 90 63 94 63 98C62 94 62 91 64 87Z','#a3423f',.65)}
${painted('M77 88C79 92 79 95 79 97C78 94 78 91 77 88Z','#ed9a65',.4)}
</g></g>`;
const insertion = art.indexOf('<g data-component="r17-inner-nape-underlapping-bundles">');
art = art.slice(0,insertion) + underpaint + art.slice(insertion);
const turns = [
  {name:'mistral-rear-left-fall-r13-tapered-split-turn',clip:'r20-rear-left-fall-r13-tapered-split-turn-rooted-outline',paths:[
    ['M62 35C59 48 55 62 44 68C34 74 26 76 23 84C21 88 22 90 25 90C20 91 20 86 22 82C27 71 39 70 47 63C55 56 58 44 62 35Z','#9c4843'],
    ['M57 52C52 63 46 68 37 72C29 76 24 79 23 84C24 79 32 77 40 74C50 69 55 62 57 52Z','#dc8e61'],
    ['M38 74C32 77 25 80 24 84C23 86 23 87 24 88C22 87 22 84 24 82C27 78 33 76 38 74Z','#efb47d'],
    ['M54 58C50 64 46 66 43 68C47 64 51 61 54 58Z','#efba80'],
    ['M24 86C23 89 25 90 28 88C26 91 22 91 24 86Z','#bd6b52'],
    ['M48 64C43 68 39 70 36 71C40 69 43 66 48 64Z','#c57c59'],
    ['M32 76C28 78 25 81 24 83C25 80 28 77 32 76Z','#f1c08a'],
    ['M27 78C24 80 23 82 22 85C22 82 24 79 27 78Z','#7f3c3b']
  ]},
  {name:'mistral-rear-left-ribbon-r13-tapered-split-turn',clip:'r20-rear-left-ribbon-r13-tapered-split-turn-rooted-outline',paths:[
    ['M59 41C55 57 51 67 40 73C33 77 27 80 26 87C25 91 28 93 31 90C29 96 24 95 24 89C24 81 32 75 40 70C50 64 55 52 59 41Z','#96443f'],
    ['M53 60C49 68 42 72 35 77C30 80 27 84 27 87C26 83 29 79 33 76C40 71 48 67 53 60Z','#d28158'],
    ['M40 74C33 79 29 82 28 85C29 81 32 77 36 75Z','#e7a271'],
    ['M27 89C27 92 29 92 31 90C30 94 27 94 27 89Z','#e69a68'],
    ['M46 70C42 73 38 75 36 77C39 74 43 71 46 70Z','#e4a272'],
    ['M32 80C29 83 28 85 28 87C27 85 29 82 32 80Z','#843e3b']
  ]},
  {name:'mistral-rear-left-broad-curl',clip:'r20-rear-left-broad-curl-rooted-outline',paths:[
    ['M61 49C58 63 53 70 42 76C32 82 25 85 24 91C23 95 27 97 30 93C29 99 23 98 22 93C21 86 28 80 38 75C51 68 56 62 61 49Z','#954640'],
    ['M55 65C51 73 41 78 34 82C28 85 25 88 25 92C24 89 26 85 30 82C38 77 49 72 55 65Z','#d28159'],
    ['M38 80C32 84 28 87 27 91C27 87 29 84 33 82Z','#edac75'],
    ['M25 93C25 96 28 96 30 93C30 97 26 98 24 95Z','#e1996a'],
    ['M48 73C44 76 40 78 38 79C42 76 45 74 48 73Z','#eaa473'],
    ['M34 82C30 85 28 88 27 90C27 88 29 85 34 82Z','#e9bb86'],
    ['M25 89C24 92 25 94 26 95C24 94 23 92 25 89Z','#803b3a']
  ]}
];
for (const t of turns) {
  art = replaceGroup(art, `<g data-component="${t.name}"`, group => {
    group = replaceGroup(group, `<g clip-path="url(#${t.clip})">`, old => old.replace('<g ', '<g opacity=".20" '));
    return group;
  });
}
// R21 fibre groups carry clip attributes, so attenuate their openings directly.
for (const t of turns) {
  art = art.replace(`<g data-component="r21-hair-fibres-${t.name}"`, `<g opacity=".28" data-component="r21-hair-fibres-${t.name}"`);
  art = replaceGroup(art, `<g data-component="${t.name}"`, group => {
    const pos = group.lastIndexOf('</g>');
    return group.slice(0,pos) + `<g data-component="r25-${t.name}-turn-planes" clip-path="url(#${t.clip})">` + t.paths.map(p=>painted(...p)).join('') + '</g>' + group.slice(pos);
  });
}
fs.writeFileSync(path.join(standard, 'parts/back-hair.svg'), art);
console.log(JSON.stringify({retained:crypto.createHash('sha256').update(input).digest('hex'),output:crypto.createHash('sha256').update(art).digest('hex')}));
