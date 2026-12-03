import {path as p, line, group, clip} from '../../fashion-brushwork.mjs';

const defs = `<defs>
 <radialGradient id="gemini-ear-shell" cx=".41" cy=".2" r=".91"><stop stop-color="#aaaee1"/><stop offset=".37" stop-color="#828ac5"/><stop offset=".76" stop-color="#5e69a9"/><stop offset="1" stop-color="#414c87"/></radialGradient>
 <linearGradient id="gemini-ear-cavity" x1=".65" y1=".05" x2=".48" y2="1"><stop stop-color="#ecd9e8"/><stop offset=".42" stop-color="#c7b6dc"/><stop offset=".71" stop-color="#9385b8"/><stop offset="1" stop-color="#615f9c" stop-opacity=".4"/></linearGradient>
 <linearGradient id="gemini-ear-fur" x1="0" y1=".08" x2=".7" y2="1"><stop stop-color="#faf3fa"/><stop offset=".54" stop-color="#e2dcf0"/><stop offset="1" stop-color="#b49dc9"/></linearGradient>
 <linearGradient id="gemini-ear-root" x1=".18" y1="0" x2=".68" y2="1"><stop stop-color="#9699cf" stop-opacity="0"/><stop offset=".32" stop-color="#777cb9" stop-opacity=".32"/><stop offset=".67" stop-color="#525994" stop-opacity=".72"/><stop offset="1" stop-color="#4b5087" stop-opacity=".18"/></linearGradient>
 <linearGradient id="gemini-ear-contact" x1=".2" y1="0" x2=".52" y2="1"><stop stop-color="#514d86" stop-opacity="0"/><stop offset=".47" stop-color="#424879" stop-opacity=".68"/><stop offset="1" stop-color="#413d71" stop-opacity="0"/></linearGradient>
 <linearGradient id="gemini-ear-edge" x1="0" y1="0" x2=".12" y2="1"><stop stop-color="#41496e"/><stop offset=".52" stop-color="#545a86"/><stop offset=".83" stop-color="#5d659a" stop-opacity=".38"/><stop offset="1" stop-color="#5d659a" stop-opacity="0"/></linearGradient>
 <linearGradient id="gemini-ear-reflection" x1="0" y1=".2" x2="1" y2=".62"><stop stop-color="#a5b1df" stop-opacity="0"/><stop offset=".44" stop-color="#afbae7" stop-opacity=".68"/><stop offset="1" stop-color="#a5b1df" stop-opacity="0"/></linearGradient>
</defs>`;

const farEar = {
  edge: 'M52.9 24.9C51.7 22.4 51.5 18.9 52.0 15.7C52.1 15.2 52.4 15.1 52.9 15.5C55.8 17.3 59.3 18.2 62.7 21.0C62.3 22.9 61.8 24.6 62.7 26.5Q63.0 27.7 63.8 28.3',
  base: 'C63.3 28.9 62.6 29.3 61.7 29.2C59.5 29.0 57.7 28.8 56.0 27.4C54.5 26.7 53.4 26.0 52.9 24.9Z',
  cup: 'M53.2 16.9C56.2 18.8 59.0 19.9 61.0 21.6C60.2 23.0 60.1 24.5 60.8 26.1C58.1 25.9 55.9 25.1 54.7 23.1C53.6 21.3 53.2 19.0 53.2 16.9Z',
  fur: 'M53.7 18.2C55.1 20.6 56.6 22.1 58.6 22.9Q58.4 22.1 57.8 21.5C59.0 22.0 59.7 22.9 60.0 24.0Q60.1 24.8 60.5 25.4C58.1 25.4 55.9 24.1 55.0 22.4C54.4 21.4 54.2 19.8 53.7 18.2Z',
  root: 'M52.9 22.9C54.6 24.2 55.5 25.1 57.3 25.2C58.8 25.3 60.4 24.9 61.7 24.2C61.9 26.5 62.6 27.2 63.4 28.5C60.2 29.1 55.5 27.2 52.9 22.9Z',
  shadow: 'M53.5 25.1C55.1 25.4 56.2 25.9 57.4 26.0C59.0 26.1 60.3 25.1 61.7 25.0C60.9 25.8 59.7 26.5 59.5 27.4C57.3 28.2 55.3 26.7 53.5 25.1Z',
  reflection: 'M53.6 22.8C54.8 24.3 55.7 24.7 57.5 25.1C56.5 25.5 55.2 25.1 54.5 24.4C54.2 24.1 53.9 23.5 53.6 22.8Z',
  rim: 'M53.4 17.1C54.1 17.7 55.0 18.3 56.2 18.7M54.2 23.8Q55.0 25.0 56.2 25.5',
  locks: 'M53.0 27.9C54.2 27.0 55.1 26.5 56.2 25.0C56.1 26.4 55.5 27.4 54.9 28.1ZM57.7 29.3C59.3 28.2 59.8 27.5 60.7 26.3C60.5 27.6 60.1 28.2 59.4 29.7Z',
  fade: [56.4,24.0,55.8,28.65],
};

const nearEar = {
  edge: 'M77.9 22.05C78.6 20.0 81.8 16.9 84.1 15.0C86.3 13.1 87.2 11.3 87.6 10.8C87.8 10.5 88.1 10.6 88.3 11.0C90.1 15.3 90.9 20.0 89.7 23.7Q89.3 24.9 88.6 25.45',
  base: 'C87.8 26.3 86.75 27.25 85.45 27.65C84.9 27.35 84.55 26.74 84.04 26.36C82.6 24.35 80.9 22.55 77.9 22.05Z',
  cup: 'M87.38 12.8C87.62 15.3 88.43 17.4 88.28 20.12C88.17 22.54 87.08 24.05 85.65 24.12C84.35 22.62 83.2 21.55 81.83 20.58C83.66 18.12 86.18 15.74 87.38 12.8Z',
  fur: 'M87.12 13.7C87.52 16.28 88.23 19.37 86.73 21.85C86.82 21.15 86.35 20.33 86.0 20.02Q85.8 21.1 85.15 21.72C84.87 21.24 84.47 20.94 83.89 20.64C85.34 19.02 86.62 16.45 87.12 13.7Z',
  root: 'M81.4 21.6C83.2 22.1 84.2 22.9 85.5 23.1C87.0 23.3 88.1 22.3 89.2 21.2C88.8 24.4 87.4 26.2 85.7 27.3C84.3 24.9 83.1 23.1 81.4 21.6Z',
  shadow: 'M82.7 23.2C84.3 23.7 85.4 24.6 86.8 24.2C87.5 24.0 88.0 23.8 88.7 23.3C88.4 24.9 87.2 26.3 86.1 26.8C85.7 25.5 84.0 24.9 82.7 23.2Z',
  reflection: 'M84.1 22.5C85.4 23.3 87.2 23.1 88.7 21.7C88.3 23.0 87.6 23.6 86.5 23.7C85.6 23.8 84.7 23.2 84.1 22.5Z',
  rim: 'M87.7 11.6C86.9 13.8 85.6 15.4 83.8 17.1M87.5 21.2Q87.2 22.7 86.2 23.3',
  locks: 'M81.4 26.6C82.4 25.4 82.7 24.3 82.4 22.8C83.6 24.0 84.0 25.5 83.9 27.3ZM84.4 28.4C85.7 27.1 86.3 26.1 86.7 24.9C87.0 26.3 86.6 27.6 85.7 28.5Z',
  fade: [84.7,22.0,85.35,27.2],
};

function paintEar(id, {edge, base, cup, fur, root, shadow, reflection, rim, locks, fade}) {
  const outline = edge + base;
  const interior = p(cup, 'url(#gemini-ear-cavity)') + p(fur, 'url(#gemini-ear-fur)') + p(root, 'url(#gemini-ear-root)') + p(shadow, 'url(#gemini-ear-contact)') + p(reflection, 'url(#gemini-ear-reflection)') + line(rim, '#ede5f6', .14, 'opacity=".73"');
  const maskId='gemini-'+id+'-hair-at-root';
  const rootFade=maskId+'-fade';
  const [x1,y1,x2,y2]=fade;
  const mask=`<defs><linearGradient id="${rootFade}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="white"/><stop offset=".34" stop-color="#ededed"/><stop offset=".71" stop-color="#858585"/><stop offset="1" stop-color="black"/></linearGradient><mask id="${maskId}" maskUnits="userSpaceOnUse" x="45" y="8" width="50" height="27"><path d="M45 8H95V35H45Z" fill="url(#${rootFade})"/><path d="${locks}" fill="black" opacity=".54"/></mask></defs>`;
  return mask+group(`gemini-${id}-ear`, '<g mask="url(#'+maskId+')">'+p(outline, 'url(#gemini-ear-shell)') + clip(`gemini-${id}-ear-clip`, outline, interior) + line(edge, 'url(#gemini-ear-edge)', .23)+'</g>');
}

// The farther ear is slightly rolled and lower on the tilted crown. The
// nearer ear has a broader cup and remains visible above the star attachment.
export function geminiSoftPointEars() {
  return defs + paintEar('far', farEar) + paintEar('near', nearEar);
}
