import {path as p, line, clip, group} from '../../fashion-brushwork.mjs';

// The hip anchor and upper sweep carry the original route. The tip turns into
// one soft hook, with shorter clumps crossing the lower return at unequal lengths.
const envelope = 'M80.2 112.6C87.4 122.8 86.8 136.2 78.8 145.9C77.4 149.7 73.9 152.5 69.4 154.5L70.1 152.9C63.4 156.5 54.7 159.6 48.3 163.8C44 166.8 41 171.1 41 175.3C40.8 178.7 42.7 181.2 45.7 182.9C48.3 184.5 50.6 185.0 53.1 184.6C51.9 186.6 49.7 187.7 47.2 187.4Q47.9 188.5 49.1 189.0C47.1 189.3 45.0 188.9 43.4 188.2Q43.6 189.5 44.9 190.7C40.5 190.1 36.7 187.6 34.8 184.6Q34.1 183.4 33.6 182.5Q32.8 183.0 31.9 184.2C31.3 181.0 31.6 177.7 32.5 175.1Q31.9 175.3 31.3 175.7C31.8 171.3 33.9 167.5 36.9 164.7C33.9 165.4 32.5 166.3 30.3 168.4C33.7 155 46.1 150.1 58.9 146.3C68.5 143.4 79.8 138.8 80 130.5C79.7 124.1 77.1 119.5 74.4 113.9Z';

const palette = {
  ground: [[0, '#6889bb'], [.38, '#738bc5'], [.67, '#8b80bc'], [1, '#a174b5']],
  shadow: [[0, '#526895', .34], [.34, '#445789', .70], [.62, '#65548d', .67], [1, '#705285', .66]],
  round: [[0, '#9cb6de', .36], [.30, '#95b5dd', .86], [.58, '#ada7d8', .86], [1, '#c6a1d5', .75]],
  tufts: [[0, '#8eadd5'], [.46, '#91a5d5'], [.72, '#ab9acd'], [1, '#caa1d8']],
  overlaps: [[0, '#637cad'], [.46, '#6377ab'], [.72, '#8070a9'], [1, '#9973b1']],
};

const gradient = (id, stops) => `<linearGradient id="gemini-r7-tail-${id}" gradientUnits="userSpaceOnUse" x1="81" y1="119" x2="36" y2="184">${stops.map(([offset, color, opacity = 1]) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`;
const paint = (d, color, opacity = 1) => p(d, `url(#gemini-r7-tail-${color})`, 'none', 0, `opacity="${opacity}"`);

// Each return carries through both bends. The narrow bodies taper into the next
// surface instead of ending in transverse or diagonal clipped carrier edges.
const darkReturn = 'M79.6 113.1C85.9 122.3 87.0 132.5 82.1 141.7C78.3 148.6 69.7 153.7 58.2 157.6C50.7 160.2 45.0 164.5 42.3 169.7C39.2 176.2 41.4 182.3 47.7 184.6C49.7 185.4 51.4 185.4 53.1 184.6C51.3 186.8 48.3 187.5 45.2 185.9C41.0 183.8 38.3 180.8 38.2 175.7C38.0 168.7 43.0 162.2 50.0 157.8C58.2 152.7 70.2 149.3 76.7 142.3C83.5 135.1 85.2 125.4 79.6 113.1Z';
const nearFace = 'M76.5 114.2C81.1 121.1 83.1 128.2 81.5 134.3C79.4 142.6 72.1 147.2 63.8 150.5C55.5 153.8 47.8 156.4 42.2 161.1C35.8 166.5 33.0 173.8 35.2 180.4C36.5 184.3 39.3 187.5 43.8 189.8C39.5 188.9 36.2 186.2 34.0 182.4C30.1 175.7 33.0 167.4 38.8 161.0C45.0 154.8 52.3 152.1 61.4 148.6C69.5 145.5 76.6 141.9 79.3 135.5C82.3 129.1 79.7 120.3 76.5 114.2Z';

// Offset, bent clumps are staggered rather than aligned in rows. Shape and
// overlap establish the volume. The few fibre marks only accent existing turns.
const clumps = [
  ['M80.4 122.8C82.3 128.8 81.2 134.6 78.1 139.1C79.8 135.2 79.7 137.2 79.5 138.2C82.0 134.7 82.4 128.7 80.4 122.8Z', 'tufts', .57],
  ['M83.1 132.5C82.7 138.9 78.4 143.2 72.7 146.3C76.2 145.0 76.3 145.5 75.5 146.3C79.7 144.0 83.2 139.1 83.1 132.5Z', 'overlaps', .82],
  ['M78.8 138.4C77.1 142.0 72.5 145.1 66.6 147.9C68.2 147.5 69.6 147.2 70.7 146.9C70.0 147.6 69.4 148.1 68.5 148.4C74.7 146.2 78.1 142.4 78.8 138.4Z', 'tufts', .72],
  ['M76.4 145.2C73.5 148.4 66.2 151.2 59.2 153.8C61.2 153.4 62.5 153.2 63.7 152.8C63.0 153.5 61.9 154.1 61.3 154.4C68.1 152.7 73.3 149.4 76.4 145.2Z', 'overlaps', .82],
  ['M69.7 147.8C64.0 149.7 58.1 151.7 53.7 154.7C55.5 154.2 57.4 153.5 58.9 153.2C58.5 153.8 58.0 154.1 57.3 154.5C61.4 152.7 66.5 151.2 69.7 147.8Z', 'tufts', .65],
  ['M62.5 154.7C55.9 157.2 50.3 158.8 46.2 163.0C47.5 162.3 48.4 162.0 49.8 161.5C49.1 162.3 48.8 162.8 48.3 163.4C51.4 161.0 56.8 159.3 62.5 154.7Z', 'overlaps', .75],
  ['M53.7 154.2C47.8 156.2 43.1 159.1 39.6 163.5C41.1 162.3 42.7 161.6 43.7 161.2C43.5 161.7 42.9 162.5 42.4 163.0C45.2 160.0 49.8 157.9 53.7 154.2Z', 'tufts', .82],
  ['M48.0 160.6C43.8 164.8 40.2 168.1 39.2 173.5C40.5 171.7 41.3 170.4 41.8 170.1C40.3 174.0 40.4 177.1 41.3 179.4C40.5 175.4 41.4 172.3 42.8 169.6C44.6 166.3 46.7 163.5 48.0 160.6Z', 'overlaps', .72],
  ['M39.3 165.0C36.7 168.3 35.0 172.2 35.6 176.2C36.0 174.6 36.3 173.4 37.1 172.5C36.6 174.4 36.7 176.3 37.3 177.5C37.1 172.4 38.0 168.6 39.3 165.0Z', 'tufts', .91],
  ['M35.1 174.5C34.2 178.7 35.7 183.3 38.9 186.0C38.3 184.8 38.2 183.5 38.2 182.6C39.3 184.2 40.5 185.2 41.5 185.7C38.2 182.9 36.0 179.6 35.1 174.5Z', 'tufts', .66],
  ['M39.0 178.0C40.4 183.7 44.0 186.8 48.0 187.1C46.9 187.6 45.5 187.4 44.2 186.8C44.8 187.8 45.6 188.2 46.5 188.7C41.7 187.6 39.7 183.1 39.0 178.0Z', 'overlaps', .68],
  ['M37.1 180.9C37.7 183.9 39.4 186.4 42.4 187.8C41.6 187.5 40.8 187.4 40.0 186.8Q40.2 187.7 41.0 188.3C38.8 186.6 37.5 184.1 37.1 180.9Z', 'tufts', .53],
];

const sweepLight = '<radialGradient id="gemini-r7-tail-sweep-light" gradientUnits="userSpaceOnUse" cx="71.2" cy="145.4" r="10.2" gradientTransform="rotate(-32 71.2 145.4) translate(0 104.688) scale(1 .28)"><stop stop-color="#afc1e9" stop-opacity=".94"/><stop offset=".5" stop-color="#a2b1e0" stop-opacity=".75"/><stop offset="1" stop-color="#a2b1e0" stop-opacity="0"/></radialGradient>';
const exposedReturn = '<radialGradient id="gemini-r7-tail-exposed-return" gradientUnits="userSpaceOnUse" cx="67" cy="151" r="10.1" gradientTransform="rotate(-22 67 151) translate(0 99.66) scale(1 .34)"><stop stop-color="#575c9d" stop-opacity=".94"/><stop offset=".57" stop-color="#62669f" stop-opacity=".71"/><stop offset="1" stop-color="#62669f" stop-opacity="0"/></radialGradient>';

function elbowPlanes() {
  // This saddle narrows where it turns towards the leg. The soft far return
  // and shorter lobe share that turn, with visibly unequal reach and thickness.
  const returnPaint = p('M77.5 142.8C74.8 147.1 70.2 150.9 64.9 152.8C60.5 154.3 56.5 156.1 51.8 157.6C57.0 154.0 60.8 152.4 64.2 150.7C62.6 150.8 61.7 150.7 60.9 150.5C67.6 148.7 73.6 146.2 77.5 142.8Z', 'url(#gemini-r7-tail-exposed-return)');
  const shoulder = p('M80.9 137.1C79.0 142.6 74.2 146.1 70.2 148.0C66.3 149.8 61.2 151.3 58.2 152.2C60.7 150.6 62.0 149.1 63.4 148.2C68.4 146.4 72.6 144.2 75.3 141.7C76.9 140.2 78.8 138.9 80.9 137.1Z', 'url(#gemini-r7-tail-sweep-light)');
  const fartherLobe = p('M74.2 145.8C70.9 148.9 63.7 151.3 59.8 153.6C61.9 152.9 63.6 152.7 64.7 152.5C64.3 153.0 64.0 153.3 63.5 153.6C67.8 152.2 71.8 149.4 74.2 145.8Z', 'url(#gemini-r7-tail-sweep-light)');
  return returnPaint + shoulder + fartherLobe;
}

export function geminiRound7Tail() {
  const defs = `<defs>${Object.entries(palette).map(([name, stops]) => gradient(name, stops)).join('')}${sweepLight}${exposedReturn}</defs>`;
  const pile = paint(darkReturn, 'shadow') + paint(nearFace, 'round') + clumps.map(([d, tone, alpha]) => paint(d, tone, alpha)).join('');
  const fibres = line('M80.9 128.1C81.2 131.6 80.3 134.8 78.9 136.6M77.0 142.2C74.7 144.7 71.6 146.2 68.1 147.4M61.9 151.1C58.4 152.4 56.2 153.3 53.1 154.9M48.5 156.4C45.7 157.8 43.9 159.4 42.0 161.0M35.7 171.8C35.2 174.1 35.4 176.3 36.4 178.5M39.0 183.5C40.1 185.0 41.5 186.1 43.0 187.0', '#d1c3e8', .16, 'opacity=".49"');
  return group('gemini-r7-continuous-tail', defs + p(envelope, 'url(#gemini-r7-tail-ground)', '#535574', .26) + clip('gemini-r7-tail-envelope', envelope, pile + elbowPlanes() + fibres));
}

export const geminiRound7TailProvenance = {
  source: 'Gemini R39 complete tail profile with new locally authored interior paint',
  use: 'R40 removes all seven registered fur carriers from the runtime visual. One continuous inner return and one convex face follow both bends, with unequal overlapping closed tufts following the same flow. The standard and twelve mixed variants use the same original silhouette and hip anchor. No source garment paint is used for these new local planes.',
  priorReview: 'Gemini R39 back N1, x69–78 / y140–152, wide oblique carrier seam and abrupt fur-direction change.',
  followup: 'R41 responds to R40 N4 by narrowing the local convex light and exposing an uneven cool fold. Local radial falloffs keep the three new shapes underneath the same S-axis flow. Existing hip and tip pixels remain untouched.',
  terminalRefinement: 'R54 shortens the visible lower clumps and threads the purple underside into the hook. The unchanged hip and upper sweep carry the original tail route.',
};
