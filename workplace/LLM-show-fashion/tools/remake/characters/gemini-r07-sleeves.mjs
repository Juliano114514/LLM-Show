import {path as p,group} from '../../fashion-brushwork.mjs';

// R07/GEM-R06-02. These are cloth turns inside each independently drafted
// lining, not transforms of skin, hands or the measured wrist interfaces.
export const geminiR07LiningDefs=`<defs>
 <linearGradient id="gemini-r07-lining-pocket" x1=".32" y1=".06" x2=".67" y2=".92"><stop stop-color="#81678f" stop-opacity=".82"/><stop offset=".48" stop-color="#aa8fba" stop-opacity=".57"/><stop offset="1" stop-color="#c8b0d2" stop-opacity="0"/></linearGradient>
 <linearGradient id="gemini-r07-lining-crest" x1=".19" y1="0" x2=".72" y2=".93"><stop stop-color="#fff9fb" stop-opacity=".18"/><stop offset=".38" stop-color="#fff9fb" stop-opacity=".91"/><stop offset="1" stop-color="#eddfed" stop-opacity=".18"/></linearGradient>
 <linearGradient id="gemini-r07-lining-return" x1=".42" y1="0" x2=".52" y2="1"><stop stop-color="#baa0c6" stop-opacity=".12"/><stop offset=".43" stop-color="#c3a8cc" stop-opacity=".82"/><stop offset=".74" stop-color="#f4e7f1"/><stop offset="1" stop-color="#9e82af"/></linearGradient>
 <linearGradient id="gemini-r07-shell-return" x1=".22" y1=".1" x2=".76" y2=".83"><stop stop-color="#27243d" stop-opacity=".87"/><stop offset=".49" stop-color="#39304d" stop-opacity=".73"/><stop offset="1" stop-color="#5d4b73" stop-opacity="0"/></linearGradient>
</defs>`;

// Visual references: 1031454-442 p19.s0's short dark return and interrupted
// narrow light; 1017384-448's complete sleeve pressure direction. This new
// cloth geometry is drafted at each upper band, not copied from a skin patch.
export function geminiR07SleeveLoad(name,[bx,by],[ex,ey],[wx,wy]){
 const dx=ex-bx,dy=ey-by,angle=Math.atan2(dy,dx)*180/Math.PI;
 const turn=dx*(wy-ey)-dy*(wx-ex)<0?-1:1;
 return group('gemini-r07-'+name+'-band-load',
  p('M1 -1.1C3.0 -.4 4.5 .4 7.3 -.5C6.4 .6 4.4 1.1 4.0 2.1C3.7 3.1 5.0 4.3 6.4 5.1C3.8 4.8 2.0 3.3 2.2 2.0C2.3 .9 1.4 0 1 -1.1Z','url(#gemini-r07-shell-return)')+
  p('M1.2 -.8C3.2 -.4 4.4 .9 6.5 .0C5.6 1.0 4.2 1.3 3.0 .8C2.2 .5 1.8 -.2 1.2 -.8Z','#ac93bc','none',0,'opacity=".57"')+
  p('M3.9 3.4C4.5 4.0 5.1 4.2 5.6 4.4C4.9 4.3 4.3 4.2 3.9 3.8Z','#c3abd0','none',0,'opacity=".45"'),
  `translate(${bx} ${by}) rotate(${angle}) scale(1 ${turn})`);
}

// Each set follows its own wrist-to-gravity direction. The lower return is
// wider on the open side and narrows underneath the folded corner.
const turns={
 'standard-left':[
  'M44.9 78.6C43.2 82.9 39.3 86.5 37.5 91.7C40.3 89.6 42.1 87.1 43.8 85.2C42.5 90.0 38.1 94.1 36.1 99.6C36.0 94.0 38.0 88.3 40.9 84.7C42.8 82.3 43.7 80.7 44.9 78.6Z',
  'M43.7 86.5C43.1 90.2 40.7 93.0 39.0 95.2C37.4 97.5 36.8 100.0 35.6 102.3C36.0 96.0 39.4 90.6 43.7 86.5Z',
  'M35.0 104.1C37.3 105.2 39.3 103.4 41.9 100.5C41.4 103.6 39.8 105.5 37.3 106.8C36.0 107.5 35.0 107.4 34.6 106.6Z'
 ],
 'standard-right':[
  'M110.8 84.0C108.7 89.6 108.2 94.2 109.0 98.4C109.8 101.8 112.0 104.1 113.6 106.8C110.9 105.4 107.6 102.7 106.6 99.0C105.8 95.6 107.2 90.7 110.8 84.0ZM105.0 101.6C107.2 104.4 110.3 107.1 114.4 108.0C112.4 109.3 109.7 108.2 107.9 107.1C106.1 105.9 105.4 104.0 105.0 101.6Z',
  'M108.8 91.7C108.1 97.1 109.2 100.6 112.6 103.9C109.1 102.8 107.3 99.8 107.7 96.4C107.8 94.7 108.2 93.2 108.8 91.7ZM105.7 105.1C108.0 108.1 110.5 109.2 114.4 110.1C111.8 111.5 108.2 110.2 105.7 105.1Z',
  'M107.4 110.6C110.0 112.0 112.8 111.5 115.4 110.4C115.9 112.6 115.1 113.8 113.7 113.3C111.8 112.8 109.2 112.0 107.4 110.6Z'
 ],
 'pose-0-left':[
  'M49.5 105.6C46.0 108.6 41.6 110.6 38.9 114.2C41.9 113.0 44.1 110.9 46.4 110.4C44.5 113.0 40.5 115.2 37.1 116.3C39.4 111.9 44.0 107.7 49.5 105.6Z',
  'M49.3 108.0C47.4 111.3 43.5 113.8 40.3 115.3C42.3 112.6 45.6 110.4 49.3 108.0Z',
  'M34.7 116.7C37.4 117.5 40.1 115.7 43.5 113.6C41.8 116.3 38.6 118.3 36.1 118.9C34.9 119.2 34.2 118.3 34.7 116.7Z'
 ],
 'pose-0-right':[
  'M102.7 89.7C104.9 94.4 105.3 98.9 108.2 101.5C109.3 102.7 110.6 102.9 111.8 104.3C109.5 104.0 107.1 102.5 105.7 100.8C104.3 98.6 103.3 94.9 102.7 89.7ZM105.7 103.0C107.7 104.9 110.0 105.5 112.1 106.3C110.9 107.7 109.3 107.8 108.0 106.5C106.8 105.5 106.0 104.3 105.7 103.0Z',
  'M105.2 96.6C105.5 100.0 107.4 102.8 110.3 104.0C107.2 104.0 105.1 102.4 104.6 99.6C104.4 98.4 104.6 97.4 105.2 96.6Z',
  'M108.2 108.6C109.5 109.4 111.0 109.7 112.4 109.4C113.1 111.1 112.9 112.2 112.0 112.4C110.5 112.2 109.2 110.5 108.2 108.6Z'
 ],
 'pose-1-left':[
  'M35.0 86.2C36.9 90.1 35.9 94.2 34.0 98.5C35.2 97.7 36.3 96.6 36.9 95.3C37.2 99.0 34.2 103.8 32.7 106.2C33.0 100.6 35.0 95.8 35.0 92.5Z',
  'M36.1 95.3C36.1 99.9 33.7 104.4 31.8 108.0C31.9 103.5 34.6 98.1 36.1 95.3Z',
  'M30.8 111.1C32.7 112.5 34.6 110.5 36.5 108.3C36.0 111.2 33.7 113.5 31.6 113.9C30.6 114.1 30.1 112.8 30.8 111.1Z'
 ],
 'pose-1-right':[
  'M101.0 112.5C100.0 115.4 100.2 118.3 102.5 120.6C104.0 121.9 104.2 122.4 104.1 123.8C101.9 122.7 99.8 120.5 99.9 117.9C100.0 115.7 100.4 114.1 101.0 112.5Z',
  'M101.0 118.5C101.4 121.0 102.3 122.1 103.4 123.0C101.9 123.8 100.1 121.8 101.0 118.5Z',
  'M101.2 124.1C102.0 124.9 102.9 124.5 103.5 123.7C103.4 125.4 102.6 126.7 101.8 126.5C101.0 126.2 100.9 125.1 101.2 124.1Z'
 ],
 'pose-3-left':[
  'M47.0 106.3C43.7 108.8 40.2 111.6 38.1 115.1C40.1 114.0 42.1 112.6 43.3 111.8C41.8 114.7 38.6 116.6 36.6 117.6C38.4 112.7 42.2 108.3 47.0 106.3Z',
  'M46.9 108.6C44.7 112.6 40.9 114.6 38.0 116.5C40.7 113.1 43.1 110.8 46.9 108.6Z',
  'M35.6 118.0C37.8 118.6 40.8 116.7 43.1 115.3C41.5 117.8 38.4 119.9 36.6 120.0C35.5 120.1 35.0 119.3 35.6 118.0Z'
 ],
 'pose-3-right':[
  'M95.5 86.1C96.2 91.0 95.7 94.5 98.2 98.2C99.4 100.1 101.2 101.5 102.6 102.5C100.2 102.3 97.7 100.2 96.5 97.8C95.1 94.7 94.8 89.9 95.5 86.1ZM98.2 102.1C99.7 103.4 101.5 104.2 103.3 104.2C102.3 106.3 100.0 106.2 98.2 102.1Z',
  'M96.4 94.0C96.7 98.0 98.4 100.1 101.2 101.5C98.1 101.3 96.0 98.9 96.4 94.0Z',
  'M100.1 108.2C101.1 109.1 102.2 109.7 103.7 109.5L104.1 112.1C102.9 112.7 101.1 110.1 100.1 108.2Z'
 ]
};

export function geminiR07LiningTurn(plan){
 const [pocket,crest,hem]=turns[plan]||[];
 if(!pocket)throw new Error('Missing R07 sleeve turn: '+plan);
 return group('gemini-r07-'+plan+'-cloth-turns',
  p(pocket,'url(#gemini-r07-lining-pocket)')+
  p(crest,'url(#gemini-r07-lining-crest)')+
  p(hem,'url(#gemini-r07-lining-return)'));
}
