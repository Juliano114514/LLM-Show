import {nativeClothPlanes} from './gemini-material.mjs';
import {path as p,line as l,clip,group as g} from '../../fashion-brushwork.mjs';
const tag=(name,s,tf='')=>g('gemini-round2-'+name,s,tf);

export function geminiRoundedChest(){
 const d='M62.3 58.3C65.6 59.2 68.6 60.8 70.4 61.7C73.2 59.5 76.5 58.7 78.7 58.7C80.5 61.9 81.1 64.7 81.2 66.9C78.4 68.8 74.6 72.9 71.7 74.7Q71.2 75.1 70.6 74.8C67.7 72.6 62.2 69.7 59.8 68.4C60 65.1 60.6 61.4 62.3 58.3Z';
 const defs='<defs><radialGradient id="gemini-r2-chest-convex" gradientUnits="userSpaceOnUse" cx="69.3" cy="64.5" r="13.2" gradientTransform="translate(0 21.9) scale(1 .66)"><stop stop-color="#fffaff"/><stop offset=".42" stop-color="#f7effb"/><stop offset=".74" stop-color="#ded0e8"/><stop offset="1" stop-color="#b4a0c5"/></radialGradient><linearGradient id="gemini-r2-inset-underside" gradientUnits="userSpaceOnUse" x1="70" y1="75" x2="70" y2="70"><stop stop-color="#796487"/><stop offset="1" stop-color="#a995ba" stop-opacity="0"/></linearGradient></defs>';
 const lower='M60.4 67.7C63.5 69.5 67.9 72.8 70.8 74.1Q71.3 74.5 71.8 74.1C75.1 71.9 78.4 68.6 80.7 67.1L80.5 69.3C77.8 71.6 74.5 74.9 71.8 76Q71.2 76.3 70.6 75.9C66.7 73.8 62.8 71.4 60.4 69.6Z';
 return tag('curved-breast-inset',defs+p(lower,'url(#gemini-r2-inset-underside)')+p(d,'url(#gemini-r2-chest-convex)','#9b87aa',.23)+clip('gemini-r2-inset-light',d,
  nativeClothPlanes('bodice','r3-white-inset',{tone:'white'})+
  p('M62.1 60.2C65 60.8 67.4 62.2 69.4 64.5C67 63.8 65.1 62.6 63 63L61.1 64.5Z','#d7c7e3','none',0,'opacity=".72"')+
  p('M64 63.8C65.8 64.4 67.2 65.8 68.5 67.9C66.6 67.4 65.1 66.6 63.7 66.6Z','#fffaff')+
  p('M78.9 61.6C79.3 64 78.4 65.4 76.1 67.3C75.1 68.7 74.2 69.8 73.9 71.6C75.8 70 78 68.3 79.1 66.5C80.1 64.7 80.4 63.3 78.9 61.6Z','#c3afd2','none',0,'opacity=".7"')+
  l('M62.1 60C65.6 61.1 68 62.5 70.2 64M72.9 73.1C75.6 71.1 77.2 69.5 79 68','#fffaff',.2)));
}

export const geminiRoundSleeveDefs='<defs><radialGradient id="gemini-r2-dark-sleeve-surface" cx=".36" cy=".22" r=".9"><stop stop-color="#67638e"/><stop offset=".33" stop-color="#464360"/><stop offset=".68" stop-color="#303049"/><stop offset="1" stop-color="#222239"/></radialGradient><linearGradient id="gemini-r2-lining-return" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#9d86b2"/><stop offset=".4" stop-color="#d6c2e3"/><stop offset=".76" stop-color="#f8eefc"/><stop offset="1" stop-color="#b9a0cd"/></linearGradient></defs>';

const returnDs={
 'standard-left':'M49.2 94.4C46.6 101.2 42.7 105.8 39.1 109.6C38.5 107.2 38.7 104.5 39.2 102.9C37.6 107.2 37.9 110.3 39.1 111.4C43.9 108.7 47.7 102.3 49.2 94.4Z',
 'standard-right':'M101.3 119.2C101.6 121.7 102 124.2 102.8 125.8C104 124.8 105.1 123.8 106 122.7L106.5 124.2C105.2 126.1 103.5 127.3 102.2 128.2C100.7 126.2 100.7 122.6 101.3 119.2Z',
 'pose-0-screenLeft':'M42 120.4C42.5 123.2 43 125.6 43.7 126.2L45.2 124.3C44.8 126.5 43.9 128 42.3 128.9C40.9 127.5 40.6 123.9 42 120.4Z',
 'pose-0-screenRight':'M104 124.5C104.8 128 105.7 130.6 106.5 131.6L107.1 131.1L107.3 132.8L105 134.2C103.7 132.7 103 128.9 104 124.5Z',
 'pose-1-screenLeft':'M42.6 117.4C42 119.4 42.2 121.2 43 122.1L45 123.2L45.7 121.5L45.6 124.9C43.9 125.7 42.2 123.9 41.7 122.5C41.2 121 41.6 118.9 42.6 117.4Z',
 'pose-1-screenRight':'M94.4 128.2C94.4 131.2 94.8 133.5 96 134.6L97 133.4L96.7 136.3C95 137 93.5 135.4 93.4 133.5C93.1 131.6 93.8 129.5 94.4 128.2Z',
 'pose-3-screenLeft':'M43.8 122.1C43.7 124.9 44.1 127.1 44.7 127.8L46.2 126.8L45.9 129.3C44.3 130.2 42.6 128.5 42.7 126.4C42.8 124.8 43.2 123 43.8 122.1Z',
 'pose-3-screenRight':'M96 124.8C96.7 128.1 97 130 97.6 130.7L98.3 130L98.1 132.6L95.7 133.4C94.5 131.6 94.6 128.3 96 124.8Z'
};
// A long, variable-width rolled face carries the wide lining into its narrow
// returned hem. Each curve follows its own sleeve/elbow, not a uniform stroke
// around every edge of the lining or a separate straight dark strip.
const rolledFaces={
 'standard-left':'M52.6 69.1C53 78.8 51.4 89.2 48.9 96C46.5 102.3 42.6 107.2 39.1 110.1Q38.5 108.9 39 107.5C42.5 103.8 45.6 99.5 47.4 94.4C50.1 86.5 51.8 76.6 52.6 69.1Z',
 'standard-right':'M112.4 78.6C108.4 84.7 104.2 90 103.7 98.2C103.4 106.2 104.2 115.5 106 122.7L104.7 124C102.2 116 101.4 105.6 102 98.2C102.6 90.8 107.5 84.6 112.4 78.6Z',
 'pose-0-screenLeft':'M50.8 73.8C48.3 82.6 47.4 89.7 48.7 95.5C49.5 98.5 51 101.1 51.5 103.6C47.9 108.4 45.7 115.3 45 124L43.6 125.7C43.7 116.9 46.2 109.2 49.6 103.5C47 98.8 45.5 95.9 46.2 90.6C46.7 85.2 48.5 79 50.8 73.8Z',
 'pose-0-screenRight':'M100.9 81.2C101.7 88.4 104.6 95.1 104.1 102.1C103.3 111.3 106.6 121.2 106.6 130.3Q106.5 131.5 105.4 132.1C105.1 121.9 101.6 112.4 102 104.6C102.9 95.3 100.6 89.9 100.9 81.2Z',
 'pose-1-screenLeft':'M39 77.8C42.9 81.6 48.1 86.4 51 91.3C51.2 100.9 46.7 113.5 45 123.4L43.7 122.5C44.9 113.8 48.9 101.7 49.3 92.1C47.7 88.2 42.7 82.5 39 77.8Z',
 'pose-1-screenRight':'M91.2 81.3C92.5 93.8 96 101.4 103.4 109.4L103.5 111.1C96 105.4 92.1 98.2 91.2 81.3ZM92.3 106.1C91.8 114.7 95.7 124.9 94.7 132.8Q95 134.8 96.4 134.9C95.2 135.5 94.4 134.8 94 133.7C92.9 125.8 89.7 115.3 92.3 106.1Z',
 'pose-3-screenLeft':'M50.5 75.6C46.9 85.3 46.4 95.3 49.8 103.9C49.6 108.3 45.5 116.8 45.9 125.9L44.9 127.4C43.8 120.1 47.1 110.6 47.9 104.3C44.3 94.5 45.6 84.5 50.5 75.6Z',
 'pose-3-screenRight':'M93.7 76.2C94 86.7 94.4 94.7 93.7 102.5C93.4 111.2 98 119.9 97.9 128.6Q97.9 129.9 97 130.9C96.8 121.6 92.3 113.3 92.2 104.4C92.8 94.9 93.2 85.7 93.7 76.2Z'
};
export function geminiLiningThickness(name,whiteD){
 const turn=returnDs[name];if(!turn)throw new Error('Missing Gemini lining return '+name);
 return tag('lined-sleeve-thickness-'+name,
  '<defs><linearGradient id="gemini-r4-lining-roll-'+name+'" x1="0" y1=".25" x2="1" y2=".7"><stop stop-color="#ab94bf" stop-opacity=".15"/><stop offset=".32" stop-color="#bca2cd" stop-opacity=".65"/><stop offset=".7" stop-color="#e8d7f0"/><stop offset="1" stop-color="#9a80ae"/></linearGradient></defs>'+
  clip('gemini-r2-inner-edge-'+name,whiteD,p(rolledFaces[name],'url(#gemini-r4-lining-roll-'+name+')'))+
  p(turn,'url(#gemini-r2-lining-return)','#a58bb8',.11));
}

export function geminiEarDepth(){
 const left=tag('ear-volume-left',
  p('M42.6 10.3C46.1 11.9 50.8 14.4 55.6 18.7C50.8 16.2 47.5 15 43.8 13.9Z','#d9d7ee','none',0,'opacity=".52"')+
  p('M50.5 23.2C53.2 26.1 56.4 27.1 60.4 26.9L62.1 28.7C57.6 29 53.4 27.8 50.5 24.6Z','#596393','none',0,'opacity=".7"')+
  p('M47.5 17.1C48.1 18 48.7 18.9 49.5 19.6L49.2 17.8C50.3 19.1 51.8 20.2 52.6 21.3L51.5 21.2L53.5 23.1C50.8 22.5 48.6 20.2 47.5 17.1Z','#fcf0f4')+
  l('M46.6 14.8C48.8 16.3 51 18.1 52.6 20.3','#a278ac',.16));
 const right=tag('ear-volume-right',
  p('M89.9 11.7C87.8 13.8 84.4 17.3 82 21.9L80.5 22.6C82.1 17.6 86.2 13.5 89.9 11.7Z','#d5d6ec','none',0,'opacity=".6"')+
  p('M84 24.2C86.2 23.7 88 22.8 90.1 21.6L89.6 25L85.2 26.2Z','#5b6595','none',0,'opacity=".6"')+
  p('M85.1 19.5L86.5 20.5L87.8 19.8L87.5 21.4L88.6 22.3C87.1 22.3 85.7 21.5 85.1 19.5Z','#fff2f6'));
 return left+right;
}

export function geminiSoftTailPaint(){
 const defs='<defs><linearGradient id="gemini-r2-tail-root-return" gradientUnits="userSpaceOnUse" x1="83" y1="123" x2="76" y2="140"><stop stop-color="#5f70a7"/><stop offset="1" stop-color="#8b9bcd" stop-opacity="0"/></linearGradient><linearGradient id="gemini-r2-tail-rolled-fur" gradientUnits="userSpaceOnUse" x1="36" y1="169" x2="45" y2="178"><stop stop-color="#8c78b9"/><stop offset=".45" stop-color="#b29bd2"/><stop offset="1" stop-color="#d6b7e9"/></linearGradient></defs>';
 return tag('continuous-soft-tail-fur',defs+
  p('M79.5 118.9C85 126.1 85.6 132.2 81.9 139.6C83.1 133.7 80.2 127.4 77.8 123.7Z','url(#gemini-r2-tail-root-return)')+
  p('M79.5 141.2C75.3 146.3 67.6 148.4 61.6 150.6C58.3 151.8 54.8 153.2 51.7 154.9C60.3 152.3 68.2 153.4 75.8 148.2C77.9 146.7 79.2 144 79.5 141.2Z','#a8b0dc','none',0,'opacity=".58"')+
  p('M57.4 151.5C50.9 152.4 42.9 156.2 39.2 161.4C41.7 160.5 43.4 159.3 45.4 158.6L43.8 161.2C48.7 158.8 52 157.8 57.4 151.5Z','#7e82b9','none',0,'opacity=".68"')+
  p('M41.9 160.3C36.3 166.3 33.2 172.8 35.2 178.2C36.2 181.9 39.4 184.8 43.9 186.6C40.8 183.6 38.8 181.4 38.2 177.6C37.8 174 39.2 169.2 41.3 166.3L39.6 167.4Z','url(#gemini-r2-tail-rolled-fur)')+
  p('M35.3 169.3C33.4 174.9 33.4 179.7 36.2 182.7L35.7 179.9L38.2 181.7C35.7 177.3 37.1 174.2 37.9 170.7L36.4 172.6Z','#d0b3e4','none',0,'opacity=".68"')+
  p('M42.7 179.9C42.9 182.4 45.5 184.8 48.8 185.9C47.1 187.4 44.6 187.3 43.2 186.4C41 185 40.9 182.4 42.7 179.9Z','#a78ace')+
  l('M80.1 125.8C82.2 130.5 82.2 133.6 80.5 137.5M69.6 149.1C65.7 150.5 62 150.8 58.3 152.4M43.7 158.9C41.4 160.4 39.7 162.3 38.8 164.1M35.8 174.5C35.5 177.2 36.1 179.4 37.5 181.4','#d0c3e8',.14));
}
