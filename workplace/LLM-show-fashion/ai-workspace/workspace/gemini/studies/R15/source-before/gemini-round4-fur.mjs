import {path as p,line as l,group,clip} from '../../fashion-brushwork.mjs';
import {geminiTailFurOverlap} from './gemini-round5-surfaces.mjs';
const g=(name,s)=>group('gemini-round4-'+name,s);
const ink='#535574';

// One ear envelope owns the cavity, rolled rim and root fur. The ivory shape
// is a soft tuft rising out of that cavity, rather than an appliqued star.
export function geminiVolumeEars(){
 const defs='<defs><radialGradient id="gemini-r4-ear-shell" cx=".38" cy=".2" r=".86"><stop stop-color="#d0d2ed"/><stop offset=".36" stop-color="#a7b2dd"/><stop offset=".73" stop-color="#7e8bc1"/><stop offset="1" stop-color="#5e6b9f"/></radialGradient><radialGradient id="gemini-r4-ear-cavity" cx=".34" cy=".25" r=".9"><stop stop-color="#eac9e3"/><stop offset=".45" stop-color="#cca6d0"/><stop offset=".77" stop-color="#9b7ead"/><stop offset="1" stop-color="#6c638d"/></radialGradient><linearGradient id="gemini-r4-ear-root" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#7f8abf"/><stop offset="1" stop-color="#505e91"/></linearGradient><linearGradient id="gemini-r4-ear-fur" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff8fa"/><stop offset=".55" stop-color="#f9ebf5"/><stop offset="1" stop-color="#c8b0d4"/></linearGradient></defs>';
 const left='M51.7 24.6C47 22.7 43.3 16.7 41.7 9.5C48.2 10.9 55.7 14.3 60.8 19.3C60.5 21.9 60.7 24 61.4 25.7Q60.6 25.6 59.9 25.2C60.6 26.5 61.3 27.7 62.2 28.7C59.8 28.9 57.5 28.4 55.6 27.4Q54.3 27 53.5 26.2L54.7 26.4C53.6 25.9 52.6 25.3 51.7 24.6Z';
 const right='M79.8 20.4C82.2 16.3 86.3 12 90.5 10.5C91.7 16.1 91.5 21.3 89.6 25C89.1 25.5 88.5 25.8 87.6 26Q87.8 25.3 87.7 24.9C87 25.9 86 26.6 84.8 26.8C84.8 25.8 84.6 24.7 83.9 23.7C82.9 22.3 81.6 21.2 79.8 20.4Z';
 const ears=g('left-solid-cat-ear',p(left,'url(#gemini-r4-ear-shell)',ink,.32)+clip('gemini-r4-left-ear-envelope',left,
  p('M42.4 10.1C48.6 12.8 54.9 16.2 59.1 20.1C57.8 22 57.3 24.5 58.2 26.7C54.6 25.7 51.6 23.1 49 20C46.4 17 44.2 13.7 42.4 10.1Z','#d5d7eb')+
  p('M44.6 12.5C49.4 14.4 54.2 17.3 57.3 20.4C57.7 21.9 57.4 23.7 58.2 25.5C54.2 24.9 50.7 22 48.3 18.8C46.8 16.8 45.5 14.5 44.6 12.5Z','url(#gemini-r4-ear-cavity)')+
  p('M44.6 12.5C45.6 16.6 48.7 20.9 51.8 23.3C54.2 25.1 56.4 26.3 58.5 26.5L57.9 24.5C53.4 23.4 50.7 20.6 48.5 17.8C46.9 15.7 45.9 13.8 44.6 12.5Z','#73658f','none',0,'opacity=".64"')+
  p('M47.1 16C48.8 17.4 50 18.4 50.6 20Q50.8 18.9 50.6 18.1C52.1 19.2 53.1 20.6 53.8 22Q54.1 21.5 54 20.8C55.8 22.1 56.3 23.2 57.6 24.1C55.5 24.2 53.1 23.7 51.8 22.5C50.3 21.2 49.2 18.5 47.1 16Z','url(#gemini-r4-ear-fur)')+
  p('M48.5 17.5C50.2 18.9 50.5 20.7 51.7 21.7C52.9 22.7 54.3 23.1 55.6 23.3C53.7 23.5 51.6 22.7 50.6 21.2C49.8 20 49.3 18.6 48.5 17.5Z','#fff9fb')+
  p('M50.6 24.1C53.7 26.2 56.4 26.9 59.5 26.4Q60.3 27.7 61.5 28.4C57.1 29 53.4 27.2 50.6 24.1Z','url(#gemini-r4-ear-root)')+
  l('M43.2 10.7C48.7 13.4 53.6 16 57.7 20.1','#f0e8f6',.22)+l('M46.3 14.6C47.6 16.2 48.7 17.7 49.6 18.7M53.8 23.2C54.8 23.9 55.7 24.1 56.7 24.1','#fff7fc',.15)))+
 g('right-solid-cat-ear',p(right,'url(#gemini-r4-ear-shell)',ink,.32)+clip('gemini-r4-right-ear-envelope',right,
  p('M90.1 11.4C86.1 14.1 83.7 17 81.9 20.7C84.3 21.8 85.6 23.2 86.2 25.6C88.7 24.3 90.2 21.5 90.4 18.3C90.6 16 90.4 13.6 90.1 11.4Z','#d2d4eb')+
  p('M89.3 13.3C89.9 17.6 89.6 20.6 87.8 23C86.7 23.7 85.8 23.7 84.9 23.1C84.5 22 83.8 21.3 83.2 20.9C84.8 17.8 86.8 15.1 89.3 13.3Z','url(#gemini-r4-ear-cavity)')+
  p('M89.3 13.3C89.5 17.4 88.8 20.5 87.4 21.7C86.5 22.5 85.8 22.9 84.9 23.1L86 24.6C89.3 23.2 90.2 18.2 89.3 13.3Z','#77638f','none',0,'opacity=".68"')+
  p('M88.5 16.4C87.9 18.2 87.2 19.1 86.4 20.1L86.1 18.9C85.2 20.2 85.4 21.1 84.6 21.9C85.4 22.3 85.6 22.8 85.9 23.3C87.6 22.4 88.3 21.2 88.5 19.7L87.6 20.2C88.1 19 88.4 17.8 88.5 16.4Z','url(#gemini-r4-ear-fur)')+
  p('M83.9 23.2C85.7 24.5 87.6 24.4 89.8 23.2L89.6 25C88.5 26 86.9 26.6 85 26.8C84.9 25.5 84.5 24.2 83.9 23.2Z','url(#gemini-r4-ear-root)')+
  l('M89.8 12.1C86.9 14.5 84.5 17.4 83.2 20.4','#f0e8f6',.2)+l('M87.4 19.4C87.1 20.5 86.7 21.4 86 21.9','#fff9fc',.18)));
 return defs+ears;
}

// Continuous S-axis: hip -> outer bend -> leftward sweep -> curled tip.
// Every fur turn follows that axis; no unrelated native hair parcels are used.
export function geminiVolumeTail(){
 const d='M80.2 112.6C87.4 122.8 86.8 136.2 78.8 145.9C77.4 149.7 73.9 152.5 69.4 154.5L70.1 152.9C63.4 156.5 54.7 159.6 48.3 163.8C44 166.8 41 171.1 41 175.3C40.7 178.9 42.5 181.4 46.5 183.5C49.1 185 51.8 185.6 54.1 185.1C51.3 188.6 47.9 189.6 44.2 188.5C44.3 190.1 45.5 191.2 47.1 192.3C41.8 192.2 37 189.5 35 185.7Q34.5 184.6 33.8 183.2C32.1 184.1 31.3 185 30.5 186.3C29.7 181.8 30.2 177.4 32.1 173.6L31.1 174.2C31.8 170.8 33.9 167.2 36.9 164.7C33.9 165.4 32.5 166.3 30.3 168.4C33.7 155 46.1 150.1 58.9 146.3C68.5 143.4 79.8 138.8 80 130.5C79.7 124.1 77.1 119.5 74.4 113.9Z';
 const defs='<defs><linearGradient id="gemini-r4-tail-ground" gradientUnits="userSpaceOnUse" x1="77" y1="120" x2="37" y2="189"><stop stop-color="#809bd1"/><stop offset=".44" stop-color="#a19bd8"/><stop offset="1" stop-color="#c49bd9"/></linearGradient><linearGradient id="gemini-r4-tail-root-round" gradientUnits="userSpaceOnUse" x1="77" y1="129" x2="86" y2="130"><stop stop-color="#95b0df"/><stop offset=".4" stop-color="#b1b5e4"/><stop offset=".75" stop-color="#8f94cd"/><stop offset="1" stop-color="#6576aa"/></linearGradient><linearGradient id="gemini-r4-tail-sweep-round" gradientUnits="userSpaceOnUse" x1="52" y1="148" x2="57" y2="161"><stop stop-color="#797cb6"/><stop offset=".27" stop-color="#a8a5dd"/><stop offset=".57" stop-color="#c3bae9"/><stop offset=".8" stop-color="#a496cf"/><stop offset="1" stop-color="#7f78b2"/></linearGradient><radialGradient id="gemini-r4-tail-curl-round" gradientUnits="userSpaceOnUse" cx="36.2" cy="175.2" r="16"><stop stop-color="#e5c1ec"/><stop offset=".37" stop-color="#cba8df"/><stop offset=".73" stop-color="#ac8aca"/><stop offset="1" stop-color="#8972b3"/></radialGradient><linearGradient id="gemini-r4-tail-tip-turn" gradientUnits="userSpaceOnUse" x1="43" y1="183" x2="41" y2="191"><stop stop-color="#d8b4e8"/><stop offset=".45" stop-color="#ba98d4"/><stop offset="1" stop-color="#8d73b5"/></linearGradient></defs>';
 const paint=
  p('M76 113.5C79.8 120 82.7 125.3 82.2 131.4C81.7 137.8 77.3 142.2 71.1 145.3C76.4 145 81.2 141.8 83.2 137.5C86.8 129.7 83.4 119 80.2 112.6Z','url(#gemini-r4-tail-root-round)')+
  p('M82.4 128.7C82.9 134.3 80.1 139.2 75.8 142.7C71.1 146.7 63.9 149.1 57.5 151.4C46.9 155.1 39.1 161.1 35.2 169.8C38.5 165.1 43.8 162.5 48.3 159.8L46.8 162.4C55.4 157.6 63.8 156.2 70.9 152.7C77.7 149.7 83.2 144.1 84.4 137.6C84.8 134.3 84.2 131.3 82.4 128.7Z','url(#gemini-r4-tail-sweep-round)')+
  p('M58.6 149.3C47.8 152.1 38.9 157.4 35.4 164.1C37.6 162.5 39.6 161.6 41.9 160.8L40.6 163.3C45.7 157.9 53.6 155.3 58.6 149.3Z','#8585be','none',0,'opacity=".68"')+
  p('M41.3 160.8C36.5 166 32.8 173.3 34.7 180.2C35.9 184.6 39.5 187.7 44.9 189C41.4 185.7 38.4 181.7 38.6 176.9C38.9 173.3 40.6 170.2 43.1 167.1L41 168.1C42 165.2 44.3 163.2 46.8 161.5L44.2 162.1L46.3 159.2C44.3 159.8 42.8 160.3 41.3 160.8Z','url(#gemini-r4-tail-curl-round)')+
  p('M32.2 175.5C31.7 178.7 32 181.5 33.2 183.5L33.5 180.2C35.8 185 39 187.3 42.6 188.5C39.7 185.6 37.7 182.3 36.6 178.7L36.5 181C34.7 178.8 34.3 175.9 34.9 173L33.4 175.7L33.7 172.7Z','#cfb0e5')+
  p('M39.8 179.5C41.8 183.7 46.2 186.9 51.4 186.3C49.5 188.2 46.8 188.1 44.5 187.5L46.1 189.3C42.9 188.5 40.9 187 39.4 184.8Q38.6 182.2 39.8 179.5Z','url(#gemini-r4-tail-tip-turn)')+
  p('M77.9 141C74.4 145 69.1 148.1 63.2 150.2C65.6 149.8 68.5 149.4 70.2 149.1L68.1 151C73.3 149.1 76.5 145.7 77.9 141Z','#c0bde9','none',0,'opacity=".55"')+
  l('M78.6 117.6C81.3 122.7 83.2 127.6 82.3 132.5M78.7 140.1C75.8 144.4 71.8 146.7 67.3 148.6M55.2 153.1C49.9 155.5 45.4 158.5 42.6 161.6M36.3 167.6C34.9 170.6 34.7 174.3 35.2 176.9M38 183C39.8 185.4 41.4 186.5 43.7 187.5','#e2cbf1',.18);
 return g('continuous-axis-fur-tail',defs+p(d,'url(#gemini-r4-tail-ground)',ink,.26)+clip('gemini-r4-tail-one-envelope',d,paint+geminiTailFurOverlap()));
}

export const geminiRound4FurProvenance={source:'Gemini authored ear and tail surfaces',use:'R31 follow-up: whole shared ear envelope, cavity, rounded variable-width rim and rooted ivory fur replace the old polygon/star sticker. One continuous S-axis tail envelope and curved transverse volume replace local native hair-return parcels. All fur flow follows the hip-to-tip axis. Original hip attachment coordinates, cat-ear roots and head rotation are retained; anatomy, hands and native mixes are unmodified.'};
