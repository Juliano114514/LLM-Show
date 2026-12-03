import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {strip,namespace} from '../../fashion-character.mjs';
import {path as p,line as l,group as g,clip} from '../../fashion-brushwork.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
// Semantic selections of complete native side-fall constructions, not the
// closed internal material units. Air-facing curves and their paint travel
// together; the selected attachment cuts are covered by the upper fall/root.
const selector={
 leftRoot:'M63 27C64 45 64 68 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 49C49 36 54 27 63 27Z',
 rightRoot:'M77 27C88 28 94 45 97 61C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C76 48 76 36 77 27Z',
 leftFall:'M56.3 42.4C57.5 46.8 59.3 51.5 61.3 57.7C63 69 64 78 64 84C65 96 63 105 55 112C47 116 38 108 38 94C38 76 44 62 47 56C50 50 54.7 47.2 56.3 42.4Z',
 rightFall:'M86.3 43C87 49 91 54 94.6 62C102 78 100 94 94 105C88 113 79 110 77 102C74 90 75 76 76 63C78 54 82.3 47.8 86.3 43Z',
};
function champagne(hex){
 const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const v=Math.pow(Math.min(1,(c[0]*.23+c[1]*.65+c[2]*.12)/210),.8);
 const stops=[[101,67,46],[166,121,76],[218,178,116],[250,223,173],[255,243,207]],at=Math.min(3.999,v*4),i=Math.floor(at),t=at-i;
 return '#'+stops[i].map((n,k)=>Math.round(n+(stops[i+1][k]-n)*t).toString(16).padStart(2,'0')).join('');
}
function leftChestReturn(){
 const defs='<defs><linearGradient id="grok43-champagne-chest-turn" gradientUnits="userSpaceOnUse" x1="59.3" y1="61" x2="64.8" y2="71.8"><stop stop-color="#b28a5a"/><stop offset=".32" stop-color="#edcb92"/><stop offset=".58" stop-color="#b88d57"/><stop offset=".83" stop-color="#f4dbae"/><stop offset="1" stop-color="#d2a770"/></linearGradient></defs>';
 const d='M59.4 59.3C61.6 61 64.1 63.2 63.7 65.5C63.3 67.5 61.9 68.7 62.2 70.4C62.6 72.4 65.3 72.7 65.1 74.8C64.3 73.6 62.5 73.9 61.5 71.8C60.4 70.3 60.6 68.5 61.5 66.7C62.8 64.1 61.4 61.8 59.4 59.3Z';
 return g('grok43-left-continuous-chest-curl',defs+
  p(d,'url(#grok43-champagne-chest-turn)','#ab8258',.13)+
  p('M63.2 65.5C63.1 67.2 61.5 68.7 61.9 70.6C62.2 72.5 63.9 73.1 64.7 73.7C63.2 73.3 61.8 72.5 61.4 71C60.8 69.4 62 67.5 63.2 65.5Z','#a97748')+
  l('M60.4 60.7C63 63 63.2 64.6 62.6 65.9M61.9 68.3C61.3 70.9 62.5 72 63.8 72.8','#f9e4ba',.18));
}
function outerLockDivision(side){
 // R11: branches converge into the existing lock, with unequal dark valleys
 // and off-centre reflections. Caller clips the paint to that same outline.
 const left=side==='left';
 return g('grok-r11-'+side+'-outer-lock-branches',left
  ?p('M42.3 77.9C39.9 85.8 31.5 89.5 27.9 96.6C25.6 101.2 26.4 105.8 27 110C24.9 106.7 24.1 102.8 25.7 98.4C28.5 90.7 38.2 85.5 42.3 77.9Z','#9e714d')+
   p('M38.1 84.1C35 89.1 28.3 93.8 27 99.6C26.3 103.3 27.7 106.3 27.9 109.7C26.4 106.7 25.3 103.1 26.1 99.4C27.6 92.8 34.2 88.9 38.1 84.1Z','#e3bb82')+
   p('M30.9 91.8C25.1 97.5 24.3 101.4 25.3 106.8C26.5 112.4 27.1 118 23.1 122.4C25.3 117.3 24.3 113.7 23.4 109.6C21.8 102.3 25.1 95.8 30.9 91.8Z','#bf8e5d')+
   p('M27.2 97.1C24.2 101.4 24.4 105.2 25.2 109.3C24 107 23.3 104.8 23.9 102C24.4 99.9 25.7 98.2 27.2 97.1Z','#f6dca7')+
   p('M25.9 111.7C27 117.6 24.6 123 20.7 125.1C23.3 122.5 24 119.4 24.1 116.9C24.2 114.9 24.6 113.1 25.9 111.7Z','#926744')+
   l('M39.2 82.3C36.2 87.5 31.8 89.8 28.7 94.1M27.6 95.4C25.9 97.8 25.2 100.1 25.2 102.6M25.6 106.2C26.5 110.8 27.4 114.6 26.3 118.2M25.2 120.4C23.9 122.8 22 124.4 19.5 125.4','#79543b',.13)+
   l('M36.2 87.7C32.3 91.2 29.9 93.1 28.2 96.5M27 98.9C26.4 100.8 26.4 102.4 26.6 104M24.1 107.2C24.5 111.6 25.6 115.4 24.2 119.2M23.4 121.3C22.8 122.5 21.5 123.6 20.3 124.1','#fff0c7',.11)+
   l('M37.4 85.9C33.8 89.9 30 92.6 28.6 95.8M24.5 101.7C24.4 103.6 24.7 105.6 25.1 107.6M26.1 114.1C26.2 116.5 25.8 118.4 24.8 120','#d6ac73',.18)
  :p('M99 74.3C104.5 83.7 116.8 87.3 121.8 94.3C126.2 100.5 122.9 106.2 120.1 110.2C120.7 105.9 123.4 102 121.2 97.4C117.4 89.5 104.3 85.7 99 74.3Z','#9e714d')+
   p('M103.7 81.6C109.4 86.9 118.1 90.7 120.9 96.6C122.4 99.9 121.5 102.8 120.4 105.3C120.5 102 120.2 99.4 118.6 96.9C114.3 90.2 107.5 87.1 103.7 81.6Z','#e1b980')+
   p('M112 86.6C118.7 90.1 124 95 124.2 100.2C124.4 105.4 119.7 110.2 120 114.4C117.3 109.6 121.8 105.9 122.1 101.5C122.5 95.3 116.3 90 112 86.6Z','#be8c5a')+
   p('M116.1 91C120.2 94.1 121.6 97.7 120.9 100.6C120.4 97.5 118.5 94.4 116.1 91Z','#f5d9a3')+
   p('M121.7 104.2C119.4 109.2 117.8 114.9 120.7 118.9C117.9 117.3 117 114.1 118.1 110.9C119 108.3 120.5 106.4 121.7 104.2Z','#906441')+
   l('M100.8 78.4C104.3 83.1 109.1 85.9 113.3 88.7M115.6 90.5C120.3 94.2 122.1 97.2 121.8 100.8M121.3 103.6C119.2 108.3 117.9 111.6 118.6 115.1M119.4 117.2C120.3 119 121.6 120.4 123.5 121','#79543b',.13)+
   l('M105.2 83.1C109.3 86.7 113.4 88.9 117.2 92.5M118.7 94.6C120.2 96.7 120.7 98.2 120.5 99.9M122.6 100.4C122.8 103.6 120.8 106.5 120 109.1M119.4 111.7C118.8 114.1 119.5 116.5 120.7 118','#fff0c7',.11)+
   l('M108.3 86.1C113 89.7 117.9 92.9 119.4 96.2M122.9 98.4C123.4 100.1 123.1 102.6 122.1 104.6M118.5 112.8C118.4 115.5 119.2 117.3 120.4 118.5','#d6ac73',.18));
}
function outerPonytails(){
 const paint='<defs><linearGradient id="grok-pony-outer-blonde" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#b28a63"/><stop offset=".26" stop-color="#e0b988"/><stop offset=".53" stop-color="#f9dfa9"/><stop offset=".77" stop-color="#dfb785"/><stop offset="1" stop-color="#ad8058"/></linearGradient><linearGradient id="grok-pony-curl-underface" x1=".1" y1=".12" x2=".88" y2=".95"><stop stop-color="#a17353"/><stop offset=".56" stop-color="#c09166"/><stop offset="1" stop-color="#ebcb96"/></linearGradient><linearGradient id="grok-pony-root-shade" gradientUnits="userSpaceOnUse" x1="70" x2="70" y1="30" y2="72"><stop stop-color="#99714f"/><stop offset=".48" stop-color="#b78b60" stop-opacity=".74"/><stop offset="1" stop-color="#d3a976" stop-opacity="0"/></linearGradient></defs>';
 const blond='url(#grok-pony-outer-blonde)',returning='url(#grok-pony-curl-underface)';
 const rootShade='url(#grok-pony-root-shade)';
 const looseTurns=g('grok-outer-pony-loose-turns',
  p('M24.9 100.2C22.8 104.6 22.4 110 20.81 114.76C19.55 118.48 17.36 120.99 14.4 121.34C17.11 122.62 20.11 120.83 21.21 117.55C22.97 112.26 22.95 106.55 24.9 100.2Z','#cfab77','#a37b56',.18)+
  l('M21.55 113.14C20.68 116.48 19.66 118.26 17.61 119.71','#efcf98',.2)+
  p('M117.84 104.7C115.97 108.67 113.85 112.43 113.97 116.28C114.1 119.51 116.35 121.39 119.06 120.49C116.86 120.32 115.51 118.65 115.52 116.21C115.58 112.63 118.3 108.72 117.84 104.7Z','#c49b6c','#9b7453',.19)+
  l('M114.99 114.18C114.55 116.49 114.87 117.74 116.18 118.94','#efd3a3',.21)+
  p('M32.5 87.6C28.92 91.05 23.22 94.22 19.35 98.51C16.7 101.46 15.57 105.14 17.51 107.71C18.59 109.1 20.32 109.44 21.65 108.76C19.45 108.66 18.47 107.25 18.49 105.55C18.56 101.79 22.78 98.12 26 95.5C28.95 93.12 30.99 90.72 32.5 87.6Z',returning,'#9e7857',.19)+
  p('M19.92 99.71C17.97 102.05 17.12 104.48 17.8 106.39C17.6 104.04 18.94 101.86 20.52 100.15C22.42 98.08 24.82 96.34 26.03 94.77C24.47 95.81 21.7 97.62 19.92 99.71Z','#efc995')+
  p('M109.82 80.25C113.88 84.16 121 85.83 126.16 90.08C130.16 93.27 131.25 97.74 129.53 101.11C128.21 103.68 126.41 104.42 124.72 103.72C126.89 103.36 128.05 101.99 128.6 99.93C129.41 96.93 127.79 93.7 124.82 91.38C119.62 87.56 113.43 86.11 109.82 80.25Z',returning,'#9e7857',.18)+
  p('M126.04 91.2C128.94 93.88 129.95 96.53 129.13 99.58C129.23 96.73 127.99 94.3 125.42 92.07C123.44 90.3 121.19 89.26 118.84 87.92C121.25 88.62 124.11 89.53 126.04 91.2Z','#f2d19f')+
  l('M18.16 104.63C17.97 106.2 18.42 107.49 19.83 108.05M126.22 91.87C127.08 92.6 127.85 93.49 128.25 94.45','#f6dbad',.2));
 const leftD='M57.4 28.8C52.4 27.2 49.1 33.6 47.9 42.3C46.3 54.7 45.7 68.7 38.2 78.1C34.3 84.4 26.6 88.9 22.5 96.5C17.3 105.6 24.7 112.5 21.5 119.8C19.6 124.5 15.2 125.5 12.9 122.9C11.1 120.8 12 117.6 14.8 116.6C10.5 117.1 9.7 121.8 11.8 124.8C14.8 129 21.5 128.1 25.3 122.1C30 115.2 23.9 106.7 29.7 98.3C33.2 92.6 41 89 45 83.7C53 73 50 59.5 51.7 45.1C52.5 38.6 54.7 33.3 57.4 28.8Z';
 const left=g('grok-outer-pony-left',p(leftD,blond,'#9c7655',.26)+
  p('M57.4 28.8C52.4 27.2 49.1 33.6 47.9 42.3C46.9 50 46.2 62.6 42.8 70.4C45.9 69.1 48.4 65.8 50.2 61.7C50.7 55.7 51 50.2 51.7 45.1C52.5 38.6 54.7 33.3 57.4 28.8Z',rootShade)+
  g('grok-r09-left-upper-split-light',
   p('M48.3 48.2C47.9 57.8 46.3 65.6 42.9 72.8C45.6 69.6 47 65.5 47.7 61.6C48.5 56.9 48.6 52.2 48.3 48.2Z','#e5c18c')+
   p('M48.8 52.6C49.1 58 48.5 64.9 45.8 69.6C47.6 64 47.9 58.2 48.8 52.6Z','#f8dfad')+
   l('M48.1 45.7C47.5 53 47.4 60 45.3 66.8M46.5 58.7C45.8 63.5 44.7 67.6 42.9 70.7','#a77a50',.16)+
   l('M48.3 49.9C48.2 55.6 47.8 60.2 46.7 64.1M46 66.3C45.3 68.2 44.5 69.5 43.9 70.4','#fff0ca',.12))+
  p('M46.8 59.1C46 69.7 43.6 77.8 38.2 84.6C34.9 88.7 28.2 92.9 25.1 98.6C22 104.3 23.2 110.5 24.1 114.4C24.9 119.7 21.3 125.5 15.8 127.1C19.9 126.6 23.1 125.1 25.3 122.1C30 115.2 23.9 106.7 29.7 98.3C33.2 92.6 41 89 45 83.7C50 77 50.8 66.6 50.4 59.7C49 64.1 47.1 66.2 46.8 59.1Z',returning)+
  // R08: separate strands share the main lock's curve, with an amber valley
  // between them. The air-facing silhouette and the bow/root stay fixed.
  p('M42.7 72.1C41.1 80.9 34.1 85.2 28.2 91.8C25.7 94.6 23.8 98.3 23.5 101.2C25.1 97.3 27.1 94.6 30.1 91.9C35.4 87.3 40.8 83 42.7 72.1Z','#edca93')+
  p('M39.9 79.3C37.6 85.2 31.4 88.4 27.3 94.5C24.8 98.2 24 101.7 24.1 105.9C24.8 101.9 25.9 98.6 28.1 95.8C32.4 90.1 37.8 86.9 39.9 79.3Z','#a87951')+
  p('M36.9 84.9C33.3 88.6 28.8 92.1 26.3 97.2C25.1 99.7 24.8 102.7 25.1 105.3C25.3 101.1 26.8 97.5 29.1 94.8C31.8 91.6 35 88.7 36.9 84.9Z','#fff0c6')+
  p('M26.18 104.94C26.13 109.45 27.21 114.58 25.2 119.04C23.91 122.71 21.3 125.66 16.84 126.39C20.58 124.52 22.58 121.92 23.61 118.39C24.86 114.42 24.67 109.51 26.18 104.94Z','#bb8c62')+
  p('M22.99 118.49C22.46 120.93 20.95 122.9 18.88 124.02C16.68 125.11 14.97 124.93 13.39 123.75C15.5 126.31 18.9 125.42 21.23 123.03C22.27 121.89 22.92 120.41 22.99 118.49Z','#f5d9a6')+
  clip('grok57-left-outer-fibres',leftD,
   p('M40.9 77.1C38.6 84.7 33.6 87.8 28.3 93.3C24.1 97.6 22.7 101.7 23.4 106.7C21.9 101.9 23.2 97.1 27.5 92.7C32.2 87.7 37.8 84.5 40.9 77.1Z','#b68860')+
   g('grok-r09-exposed-left-return-strands',
    p('M24.3 102.3C23.3 106.5 24.6 110.7 24.4 114.2C23.9 111.9 22.8 107.8 24.3 102.3Z','#edce9c')+
    p('M24.6 116.2C24 119.3 22.5 121.6 20.2 123.2C21.9 121.3 22.9 118.8 24.6 116.2Z','#f7dfb2')+
    p('M23.1 106.7C23.2 110.1 24.3 113.1 23.7 116.9C23.1 120 21.5 121.8 19.6 123C21.2 121 22 118.7 22.4 116C22.8 112.4 22.4 109.6 23.1 106.7Z','#b4865b')+
    l('M23.4 108.5C23.7 111.8 24.1 114.3 23.5 116.5M22.7 118.1C21.8 120.4 20.4 122.1 18.5 123.1','#fff0c9',.13))+
   p('M26 108.9C26.5 113.1 26.3 116.8 24.2 120.1C22.7 122.8 19.8 125.1 16.6 125.5C19.5 124.3 21.7 122.2 23.2 119.5C25.2 116.1 25.9 112.9 26 108.9Z','#a87954','none',0,'opacity=".75"')+
   p('M31.7 90.5C29.1 94 25 96.8 23.9 102C24.1 96.8 28.2 93.8 31.7 90.5ZM22.7 117.3C22.2 120.7 19.7 123 17 123.5C19.6 122.2 21.3 120.7 22.7 117.3Z','#fff0cb')+
   l('M25.16 105.3C24.91 107.18 25.25 108.62 25.51 110.29M15.21 125.9C16.46 126.18 17.71 125.79 18.76 125.2','#f9deb0',.2)+
   g('grok-r08-left-root-to-tip-fibres',
    l('M49.7 44.6C48.7 54.8 48.1 64.8 44.9 72.7M47.9 61.5C46.6 71.4 42.4 79.9 36.4 85.4M41.6 78.3C37.8 84.3 30.2 88.2 25.8 95.7','#a27450',.16)+
    l('M49.2 47.3C48.5 54.9 47.9 61.4 46.9 66.7M45.4 71.8C43.1 78.8 38.3 83.1 33.8 87.1M30.8 89.4C27.2 92.7 24.2 96.3 23.2 100.5','#fff0cb',.13)+
    p('M24.1 105.3C24.4 109.1 25.6 112.6 25.3 116C25.1 119.1 23.6 121.5 21.7 123.2C24 120.4 24.6 117.4 24.1 114.3C23.7 111.6 23.5 108.1 24.1 105.3Z','#d6b17c')+
    l('M24.4 107.5C24.8 111.9 26.4 116.1 24.1 120.3M23.5 117.1C22.7 120.4 20.8 123.1 18.4 124.1','#fff0c9',.13)+
    l('M26.2 107.2C26.6 112.4 28.2 116.2 25.1 120.6M23.5 121.1C22.6 122.7 21.7 123.5 20.1 124.4','#9e714e',.14))));
 const rightD='M83.5 28.4C88.9 27.4 91.4 33.7 92.6 42.6C94.1 55.7 96.9 66.5 105.1 74.7C112.6 84.6 122 86.5 124.9 97.2C126.7 103.8 121.4 108.4 120.6 113.9C119.8 119.4 124.6 122.4 128.1 120.1C130 118.8 130.4 116.6 128.6 114.8C132.8 116.1 131.7 120.8 129.1 122.5C123.9 125.9 117.7 123.1 116.2 118.3C112.9 109.3 120.4 104.8 116.4 97.4C112.5 90.1 103 88.8 96.4 79.2C89.6 69.5 91.7 56.3 89.5 44.7C88.1 37 86 32.1 83.5 28.4Z';
 const right=g('grok-outer-pony-right',p(rightD,blond,'#9c7655',.26)+
  p('M83.5 28.4C88.9 27.4 91.4 33.7 92.6 42.6C94.1 55.7 96.9 64.7 101.7 71C97.9 70.4 94.7 66.4 92.5 61.9C91.3 56.5 90.5 50.4 89.5 44.7C88.1 37 86 32.1 83.5 28.4Z',rootShade)+
  g('grok-r09-right-upper-split-light',
   p('M92.2 48.8C93.7 54.7 94.7 61.5 96.9 66.5C98.2 70.2 100.7 73.5 103 77.5C98.9 73.3 96.3 67.7 95 62.2C94 57.3 92.9 53.1 92.2 48.8Z','#e2bd87')+
   p('M94.4 55.8C95.2 59.8 96.3 64.7 98.1 68.3C99.2 70.7 100.4 72.5 101.4 73.9C98 70.8 96.3 67.1 95.5 63.9C94.9 61.4 94.5 58.7 94.4 55.8Z','#fff0c6')+
   l('M92.3 46.9C93.5 53 94.3 60 96.4 65.7M95.3 60.5C96.4 66.4 99.1 70.8 101.9 74.2','#a87951',.16)+
   l('M93.1 51.6C93.8 55.3 94.3 59.4 95.3 62.4M97.1 66.8C98.2 69.2 99.7 71.6 101 73.1','#fff0ca',.12))+
  l('M98.2 67.2C99.1 70.9 101.1 74.3 102.8 76.5','#ad815e',.2,'opacity=".7"')+
  p('M91.9 52.8C92.4 65.9 94.7 74.2 100.6 80.8C106.7 87.6 116.2 91.1 119.4 97.4C122.6 104 116.1 109.6 117.8 116.1C118.5 119.8 121.1 122.5 125.9 123.4C121.6 124.2 117.7 121.8 116.2 118.3C112.9 109.3 120.4 104.8 116.4 97.4C112.5 90.1 103 88.8 96.4 79.2C91.8 72.7 91 61.7 91.9 52.8Z',returning)+
  p('M100.1 69.9C103.1 79.1 111.5 84.3 117.2 90C120.6 93.3 122.6 97.2 122.3 100.8C121.8 96.9 119.5 94 116.4 91.6C110.3 86.7 103.6 81.7 100.1 69.9Z','#eac58d')+
  p('M104.3 79.7C108 84.3 114.5 87.9 118.4 92.6C120.9 95.7 121.8 98.5 121.2 101.8C121.1 98.4 119.6 95.9 117.5 93.6C113.2 89.4 107.3 86.5 104.3 79.7Z','#a97b54')+
  p('M109.1 85.1C113.8 88.8 120.2 92.4 121.5 97.4C122.1 99.9 121.2 102.3 120.3 104C121.1 100.2 119.8 97.4 117.8 95C115.4 91.9 111.7 88.6 109.1 85.1Z','#fff0c6')+
  p('M122.01 97.44C123.93 102.04 119.36 108.71 118.88 112.54C118.39 116.43 120.06 119.72 123.55 121.12C118.81 120.75 117.1 117.34 117.4 113.74C117.79 108.07 121.91 104.34 122.01 97.44Z','#a87553')+
  p('M119.9 112.48C119.31 116.42 121.36 119.92 124.47 120.06C126.08 120.22 127.39 119.83 128.25 118.7C127.76 120.43 125.61 121.27 123.84 120.98C120.34 120.35 118.63 117.17 119.9 112.48Z','#f2d29c')+
  clip('grok57-right-outer-fibres',rightD,
   p('M103.3 77.6C109.5 84.2 118.3 87.7 122 94.2C125 99.5 123.7 104.6 120.9 108.3C122.9 103.5 123.6 99.6 120.9 95.3C116.5 88.2 107.4 85.8 103.3 77.6Z','#b9885e')+
   g('grok-r09-exposed-right-bend-strands',
    p('M100.1 77.5C104.5 84.7 112.4 87 117.4 91.9C112.1 88.6 103.9 86.3 100.1 77.5Z','#e5c08a')+
    p('M117.8 93.1C120.8 96.3 121.5 100.4 120.3 103.5C120.4 99.4 119.4 96.7 117.8 93.1Z','#f9dfac')+
    p('M106 83.4C112.5 87 119.1 91.2 121.1 96.2C122.4 99.4 121.9 102.2 120.5 105.3C120.8 101.5 119.7 98.7 117.8 96.5C114.4 92.3 109.9 89.8 106 83.4Z','#b17f55')+
    p('M112.6 88.8C116.1 91.1 119.7 94 120.3 97.6C118.8 94.4 115.4 92.5 112.6 88.8Z','#fff0c6')+
    l('M110.5 87.1C115 89.6 119.3 93.3 120.6 97.2M120.5 99C120.7 101.4 119.8 103.3 119.2 105.2','#fff0ca',.13)+
    l('M113.2 90.4C116.4 92.9 119.2 95.9 119.7 98.8M119.5 101C119.3 102.5 118.9 103.8 118.3 105.1','#956846',.15))+
   p('M106 81C110.3 84.4 114.9 86.3 118.1 89.9C113.8 86.9 109 85 106 81ZM120 92.8C122.3 94.9 123.4 98.4 122.4 101.4C122.4 98.2 121.2 95.5 120 92.8Z','#fff0ca')+
   p('M122.8 104.2C121 108.9 118.9 111.7 119.1 115.2C119.3 119.2 122 121.7 125.1 121.9C121.2 122 118.4 119.6 118.3 115.3C118.3 111.6 121 107.1 122.8 104.2Z','#e6c391')+
   p('M119.9 114.7C120.3 118.1 122.7 120.3 126 119.9C123.2 121 120.3 119.3 119.9 114.7Z','#fff0cb')+
   l('M109.9 85.7C111.76 86.96 114.04 88.42 115.91 90.1M126.03 122.13C127.64 121.71 128.98 120.66 129.44 119.47','#f9deb0',.21)+
   g('grok-r08-right-root-to-tip-fibres',
    l('M91.5 44.8C93.3 56.5 94.5 65.2 99.5 72.5M96.9 66.3C101 77.6 110.7 82.4 117.1 89M113.3 85.1C118.2 88.1 122.8 92.6 123.2 97.1','#9e714e',.16)+
    l('M92.7 49.2C94.2 57.8 95.8 65.8 99.8 71M101.5 74.2C106 80.8 113 84.2 118.8 90.5M120.6 93.3C122.3 96 122.3 98.8 121.8 100.8','#fff0c9',.13)+
    p('M120.5 105.2C118.9 108.5 118.2 111.9 118.6 115C118.9 117.5 120.4 120.5 123.1 121.1C119.9 120.5 118.1 118.1 117.7 115.4C117.1 112.1 118.5 108.6 120.5 105.2Z','#c89f6d')+
    l('M121.2 106.9C119.8 110.3 119 113.1 119.5 116M118.3 113.4C118 117.1 120.5 120.7 123.7 121.2M126 120.9C127.4 120.5 128.4 119.4 128.7 118.3','#fff0cb',.13)+
    l('M119.5 106.2C117.4 110.2 116.6 114.1 117.9 117.4M120.7 119.6C122 121 123.8 121.9 125.6 121.7','#9e714e',.14))));
 return paint+looseTurns+left+right+g('grok-r11-outer-division',
  clip('grok-r11-left-outer-branch-boundary',leftD,outerLockDivision('left'))+
  clip('grok-r11-right-outer-branch-boundary',rightD,outerLockDivision('right')));
}
function dividedFallVolume(side,mother){
 // R10: the whole native air-facing form is retained as an alpha boundary.
 // Unequal filled branches cut through the broad light face; fibres describe
 // the resulting planes, rather than substituting parallel lines for volume.
 const left=side==='leftFall',id='grok-r10-'+side+'-native-alpha';
 const matte=namespace(mother.replace(/#[a-f\d]{6}/gi,'#ffffff'),id+'-matte');
 const paint=left
  ?p('M53.2 57.8C52.5 65.5 47 71.3 47.6 78.2C48.1 83.2 53.4 87.1 55.1 91.9C51.8 88.8 47 86.2 45.9 81.5C44.4 73.8 50.7 66.4 53.2 57.8Z','#a2764e')+
   p('M51.3 65.5C49.8 70.7 48.2 75.7 49.5 80.2C50.3 83.3 53.2 85.9 54.2 89C50.9 86.2 48.2 83.7 47.8 80.3C47.2 74.7 49.3 70.5 51.3 65.5Z','#efcf98')+
   p('M52.6 78.4C53.1 83 57 86.9 56.5 91.2C56.1 94.6 53.4 96.8 51.9 98.4C53.3 95.3 54.4 92.8 54.1 90C53.8 85.8 51.8 82.4 52.6 78.4Z','#bb8e5c')+
   p('M48.9 72.5C47.3 76.3 47.6 79.7 49.2 82.3C47.7 81.5 46.8 79.4 47.2 77.2C47.4 75.4 48.1 74 48.9 72.5Z','#fff0c5')+
   l('M52.1 61.9C51.4 66.3 48.4 70 47.6 73.6M49 80.5C50.1 83.3 52.5 85.2 53.4 87.5M54.7 90.9C54.5 93 53.4 94.8 52.3 96','#805c3e',.17)+
   l('M50.1 68.5C48.6 72.1 47.8 74.4 48.1 77M50.4 83.6C51.8 85.5 53.1 86.7 53.7 88.4','#fff0c8',.13)
  :p('M85.1 54.1C85.7 61 90.2 66.2 89.2 73.5C88.5 79.1 83.8 83.6 82.1 89.7C82.3 84 86.4 78.3 86.8 73.7C87.4 66.8 84.2 61.2 85.1 54.1Z','#a2764e')+
   p('M86 61.4C87.1 66.9 88.4 71.6 86.8 76.1C85.9 79.1 83.7 82.3 83.2 85.5C82.6 82.1 85.1 77.9 85.8 75.2C87.1 70.6 86 66 86 61.4Z','#f0d19c')+
   p('M87.4 77.5C85.1 82.8 82.1 86.2 82.5 91.6C82.7 94.6 84.7 96 85.8 98C83.1 96.2 80.9 94.4 80.8 91.4C80.5 85.3 85 81.2 87.4 77.5Z','#b58959')+
   p('M88 66.5C89.3 70.5 89.1 73.4 87.4 76.5C88.2 72.7 87.8 70.2 88 66.5Z','#fff0c7')+
   l('M85.4 58.6C85.7 63.7 88 67.7 87.8 71.9M86.7 76.9C85.5 80.2 83.4 82.9 82.8 85.1M82.1 89.8C82.2 92.2 83.2 94 84.1 95.1','#805c3e',.17)+
   l('M86.1 64.1C87.2 67.4 87.6 69.7 87.2 72.3M84.8 80.8C83.5 83.4 82.6 85.9 82.5 87.5','#fff0c8',.13);
 return g('grok-r10-'+side+'-divided-volume',`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${matte}</mask></defs><g mask="url(#${id})">${paint}</g>`);
}

function rootFallDivisionR12(side,mother){
 const left=side==='leftRoot',id='grok-r12-'+side+'-alpha';
 const matte=namespace(mother.replace(/#[a-f\d]{6}/gi,'#ffffff'),id+'-matte');
 const paint=left
  ?p('M52.7 37.9C51.4 46.8 50.2 54.7 48.1 62.2C46.8 67.7 43.9 72.8 44.8 78.6C42.7 72.9 45.6 66.1 46.8 61.4C49.1 53.3 50.5 45.7 52.7 37.9Z','#9a7049')+
   p('M50.9 45.8C49.9 53.8 48.1 62 45.9 67.5C47.2 60.1 48.2 52.3 50.9 45.8Z','#e4c08a')+
   p('M48.3 57.8C47.3 65.4 44.4 71.9 45.3 77.2C45.8 80.8 48 83.7 49.2 85.7C46.2 83.5 44.1 80.8 43.8 77.2C43.3 70.8 46.2 64.4 48.3 57.8Z','#bc8e59')+
   l('M51.7 41.4C50.2 48.5 49.4 53.3 48 58.2M47.5 60.3C45.8 66.2 44.1 70.7 44.2 74.5M45 78.8C45.5 80.3 46.4 81.5 47.3 82.7','#75553a',.13)+
   l('M50.9 43.7C50 49.1 49.5 53.5 48.5 57.5M47.1 63.6C45.9 67.3 44.8 70.2 44.6 72.8M45.6 76.3C45.6 78.8 46.9 80.5 47.8 82','#fff0c6',.1)
  :p('M87 38.3C88.8 46.1 90.9 54.2 90.5 61.9C90.2 68.4 87.2 74.9 84.1 79.2C85.5 74.2 88.1 68.2 88.3 62.1C88.6 53.8 87.2 45.4 87 38.3Z','#9a7049')+
   p('M88.3 46.2C89.9 53.3 90 60.9 88.2 66.3C88.6 59.6 88.1 53.2 88.3 46.2Z','#e4c08a')+
   p('M89.2 59.3C89.2 67.1 86.1 74 82.6 79.5C81.5 81.4 80.3 84.3 80.5 86.7C78.9 83.6 80.8 79.6 82.4 77.1C85.9 71.2 87.9 66 89.2 59.3Z','#bc8e59')+
   l('M87.8 41.9C88.3 48.1 89.7 53.5 89.5 58.8M89.1 61.8C88.5 68.2 86 73.5 83.9 77.1M82.3 80.1C81.5 81.8 81.2 83.2 81.3 84.8','#75553a',.13)+
   l('M88.4 44.1C89.1 48.9 90 53.6 89.9 57.3M88.3 64.1C87.6 68.2 85.9 72.1 84.5 74.5M83.3 77.5C81.9 79.7 81.2 81.9 81.1 83.6','#fff0c6',.1);
 return g('grok-r12-'+side+'-root-valley-volume',`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${matte}</mask></defs><g mask="url(#${id})">${paint}</g>`);
}

function rootedLockPlanesR13(side,mother){
 const id='grok-r13-'+side+'-alpha';
 const matte=namespace(mother.replace(/#[a-f\d]{6}/gi,'#ffffff'),id+'-matte');
 const paint=side==='rightRoot'
  ?p('M90.2 47.8C93 58 95.1 65.8 92.1 75.1C90.3 80.5 85.4 85.8 83.5 91.2C83.8 85 88.5 80.3 90 74.5C92.4 65.2 91 57.1 90.2 47.8Z','#a6784d')+
   p('M91.6 55.5C93.5 63.6 94 69.7 91.8 75.4C92.4 68.7 91.3 63.1 91.6 55.5Z','#edc88d')+
   p('M91.1 72.2C90.4 78.2 86.8 81.8 85.4 87.3C85 89.3 85.4 91.5 86.6 93.2C83.8 91.8 83.5 89.3 84.1 87.1C85.8 80.9 89.3 77.5 91.1 72.2Z','#ba8956')+
   p('M93.7 63.8C95 68.8 94.6 72.8 92.6 76.5C93.5 72 93 68 93.7 63.8Z','#fff0bd')+
   l('M90.6 51.8C91.5 57.8 93.4 65.7 92.3 71.2M91.5 75.7C90.3 79.6 87.2 82.9 85.9 86.6M85.1 89.1C85.2 90.4 85.7 91.5 86.3 92.1','#785639',.14)+
   l('M91.2 53.5C92.6 59.8 93.9 65.4 93.4 69.8M92.1 73C91.7 76.2 89.8 79.2 88.4 81.4M86.5 84.7C85.6 86.2 85.2 87.6 85.3 88.9','#fff1c9',.11)
  :p('M47.7 48.9C46 58.7 41.7 65.8 41.3 73.2C41 79.4 44.9 84.8 48 88.8C42.2 85.8 39.1 79.8 39.9 73.2C40.7 64.8 44.8 56.2 47.7 48.9Z','#a6784d')+
   p('M44.5 59.5C42.1 65.6 41.1 71.3 42.2 76.2C41.8 70.8 43.1 66 44.5 59.5Z','#f1cf96')+
   l('M46.1 53.8C44.2 60.7 40.6 68.7 40.9 73.4M41.3 76.1C42 80.7 44.6 84 46.7 86.4','#785639',.13)+
   l('M45.8 57C43.2 64.6 41.9 68.3 42.1 72.9M42.7 78.8C43.5 81.6 44.7 83.2 46.4 84.9','#fff1c9',.11);
 return g('grok-r13-'+side+'-unequal-lock-planes',`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${matte}</mask></defs><g mask="url(#${id})">${paint}</g>`);
}

function middleFallBranchesR14(side,mother){
 const id='grok-r14-'+side+'-alpha',left=side==='leftFall';
 const matte=namespace(mother.replace(/#[a-f\d]{6}/gi,'#ffffff'),id+'-matte');
 const paint=left
  ?p('M49.6 64.7C47.5 72.4 43.8 77.5 45.1 84C46.1 88.3 50.4 91.2 51.7 95.1C52.6 97.8 51.6 100.1 49.6 102C50.2 98.4 49.6 96.1 47.3 93.6C43.8 89.7 41.8 86.4 42.8 81.8C44 75.4 47.2 70.1 49.6 64.7Z','#a1754c')+
   p('M46.5 75.2C44.8 80.5 44.5 84.1 47.3 88.1C49.6 91.1 52.1 93.4 52 96.5C50.8 93.6 48.5 92 46.5 89.7C43.4 85.9 43.4 81 46.5 75.2Z','#edca91')+
   p('M48.9 85.8C51.7 88.9 54.9 90.4 55.1 94.7C55.2 98.6 52.8 103.1 50.6 105.8C51.8 102.1 53.6 98.9 53.3 95.3C53 91.9 50.6 89.8 48.9 85.8Z','#bd8f5d')+
   l('M48 69.3C45.8 74.9 43.8 79.1 44.3 83.2M45.3 86.2C47.1 90.2 50.3 91.8 51.1 94.3M53.9 95.8C53.9 99 52.8 101.7 51.8 103.5','#79573b',.14)+
   l('M46.9 72.9C45.3 77.1 44.5 79.5 44.9 82.1M46.5 86.5C47.8 89.1 49.7 90.5 50.9 92M54.2 93.3C54.6 96.4 53.3 99.4 52.5 101.1','#fff0c4',.11)
  :p('M89.6 59.2C90.1 66.1 93.4 70.3 92.1 76.6C90.8 82.7 85 86.1 84.3 92C83.7 97 87.1 99.5 88.4 102.1C84.9 100.3 82.2 97.3 82.5 92.4C82.9 86.1 88.2 81.9 89.7 76.5C91.4 70.1 89.1 65.3 89.6 59.2Z','#a1754c')+
   p('M91 68.2C92.1 72.6 92.2 76 89.5 80C87.3 83.4 84.8 86.1 84.8 90C84 86.5 86.3 82.9 88.2 79.8C90.6 75.8 90.9 72.3 91 68.2Z','#edca91')+
   p('M88.1 85.9C85.3 90.2 85.4 94.7 87.4 97.7C89 100.2 91.2 101.3 91.6 104C89.5 102 86.8 100.7 85.4 98.1C83.2 94.2 84.5 89.1 88.1 85.9Z','#bd8f5d')+
   l('M89.9 63.6C90.6 68 92 71.9 91 75.9M89.3 80.7C87.6 83.8 84.5 86.2 84 89.2M85.1 94.8C85.9 98.3 88.4 99.8 89.6 101.2','#79573b',.14)+
   l('M90.9 66.4C92.4 70.9 92.4 74.7 90.9 77.7M88.1 82.8C86.1 85.5 84.8 87.4 84.6 89.9M85.7 93C85.8 95.6 87.1 97.8 88.8 99.3','#fff0c4',.11);
 return g('grok-r14-'+side+'-forked-middle-strands',`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${matte}</mask></defs><g mask="url(#${id})">${paint}</g>`);
}

// R15: divide the visible native root-to-mid fall, rather than hidden crossings.
// The unequal valleys separate and rejoin; each bright leaf tapers before the
// next turn. The actual1026875 mother still owns every air-facing boundary.
function visibleRootStrandsR15(side,mother){
 const left=side==='leftRoot',id='grok-r15-'+side+'-alpha';
 const matte=namespace(mother.replace(/#[a-f\d]{6}/gi,'#ffffff'),id+'-matte');
 const paint=left
  ?p('M51.8 40C50.6 48.2 46.3 58.4 44.8 66.2C43.5 72.4 44.2 77.9 47.8 82.8C43.4 79.9 41.7 74.6 42.9 68.2C44.6 58.9 49.4 49.3 51.8 40Z','#9f754e')+
   p('M48.8 51.2C46.5 60.1 44.9 66.5 45.4 71.9C44.1 68.1 44.8 62.4 46 58.2C46.9 55.2 47.9 52.7 48.8 51.2Z','#f7dda7')+
   p('M47.9 68.8C46.1 74.7 47.5 79.8 50.8 83.9C52.5 86.1 54.1 88.9 53.5 91.6C52.8 88.2 50.8 86.6 48.9 84.5C45.1 80.2 44.9 75.7 47.9 68.8Z','#bf925e')+
   l('M50.8 44C49.2 51.1 46 59.1 44.5 65.8M44.2 70.2C43.8 74.6 45.1 78.3 46.8 80.4M49.4 77.5C49.9 80.5 52.5 83.5 53.6 85.8','#fff0c4',.16)+
   l('M48.9 48.7C47.9 53.9 44.7 61.8 43.9 65.6M46 72.6C45.5 76.5 47.5 80.5 49.2 82.4','#7e5b3e',.17)
  :p('M86.5 40.6C90.3 47.5 94.1 57.9 93.4 65.2C92.9 71.6 88.3 77.5 86.1 83.8C86.4 77.5 90.7 71.6 91.1 65C91.7 56.5 88.7 48.4 86.5 40.6Z','#9f754e')+
   p('M90.7 49.3C93.2 56.1 94.8 63.9 92.9 69.7C93.2 62.8 91.7 56.1 90.7 49.3Z','#f4d59b')+
   p('M95.1 59.7C97.8 66.4 96.7 72.9 92.5 78.6C90.1 81.9 88.6 85.1 89.5 89.7C86.9 86.5 87.6 82.8 90.2 78.6C94.6 72 96.1 67.2 95.1 59.7Z','#bb8a56')+
   p('M93.6 72.1C92.8 76.1 89.9 79.3 89.3 82.5C88.8 84.6 89.1 86 89.8 87.3C87.9 86.3 88.2 83.8 88.8 82C90 78.3 92.4 75.2 93.6 72.1Z','#f9e0aa')+
   l('M88.5 44.8C91 51.9 93.2 59.7 92.9 64.3M92.2 68.3C91.3 72.5 88.7 76.8 87.7 79.4M95.8 65.4C96.2 69.9 94.5 74.2 92.7 76.8M89.3 81.2C88.5 83.7 88.8 85.6 89.5 86.9','#fff0c4',.16)+
   l('M90.4 48.1C92.7 55.9 94 61.2 93.8 65.9M91 72.2C89.9 75.1 87.6 78.9 87.1 81.6M94.3 73.6C92.8 77 90.3 79 89.8 81.7','#7e5b3e',.17);
 return g('grok-r15-'+side+'-visible-strand-planes',`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="226">${matte}</mask></defs><g mask="url(#${id})">${left?paint:g('grok-r15-measured-right-strand-frame',paint,'translate(-6 0)')}</g>`);
}

export async function grokMotherHair(){
 const sources={},placements=[];
 const read=async id=>{
  const file=path.join(root,'../../qq-show-fashion/fashion/extracted',id+'.swf/frames/1.svg'),b=await fs.readFile(file);
  sources[id]={file:path.relative(path.dirname(root),file).replaceAll('\\','/'),svgSha256:crypto.createHash('sha256').update(b).digest('hex'),method:'Whole native component is the mother construction; native contour and internal paint stay together.'};
  return strip(b.toString()).replace(/#[a-f\d]{6}/gi,champagne);
 };
 const mother=await read('1026875-482'),crown=await read('1014731-482'),shell=await read('1014731-402');
 const part=(name,key,tf='')=>{
  placements.push({name,source:'1026875-482',selector:selector[key],transform:tf||'identity',scale:1,originalPathEdits:[]});
  const refine=key==='leftFall'||key==='rightFall'?namespace(dividedFallVolume(key,mother),'grok-r10-volume-'+name)+namespace(middleFallBranchesR14(key,mother),'grok-r14-middle-'+name):namespace(rootFallDivisionR12(key,mother),'grok-r12-root-'+name)+namespace(rootedLockPlanesR13(key,mother),'grok-r13-root-'+name)+namespace(middleFallBranchesR14(key==='leftRoot'?'leftFall':'rightFall',mother),'grok-r14-exposed-root-'+name);
  const r15=key.endsWith('Root')?namespace(visibleRootStrandsR15(key,mother),'grok-r15-visible-'+name):'';
  return g('grok5-native-complete-'+name,clip('grok5-'+name,selector[key],namespace(mother,'grok5-mother-'+name)+refine+r15),tf);
 };
 const back=outerPonytails()+
  part('left-inner-hook','leftFall','translate(-6 38) rotate(-2 55 50)')+
  part('right-inner-hook','rightFall','translate(7 36) rotate(6 86 50)')+
  part('left-crossing-middle','leftFall','translate(-7 17) rotate(21 55 50)')+
  part('right-crossing-middle','rightFall','translate(9 16) rotate(-24 86 50)')+
  part('left-continuous-pony-root','leftRoot','translate(-2 -1) rotate(8 55 33)')+
  part('right-continuous-pony-root','rightRoot','translate(5 -1) rotate(-10 86 33)')+
  g('grok5-complete-native-rear-crown',namespace(shell,'grok5-native-rear-crown'));
 // The native crown section at y=24 sits just left of the native face axis.
 // Register only this scalp layer; the free fall and collar curl have their own roots.
 const front=g('grok45-registered-front-crown',namespace(crown,'grok5-native-front-crown'),'translate(.5 0)')+leftChestReturn();
 return {back:g('grok5-interlaced-champagne-twin-falls',back),front:g('grok5-native-parted-crown-and-temple-curls',front),provenance:{
  component:'Grok fifth full mother-form hair reconstruction',r15VisibleRootStrands:'R14-GROK-01 / HUM-R08-06: two final exposed root mothers receive unequal branching amber valleys, offset tapered gold leaves and fine strands ending at different turns, inside unchanged native1026875 alpha and selector. Exact1014947 thin tapered ends and1026875 S-locks visually confirmed. All root matrices, crown, front curls, bows and R08-R14 construction preserved; newly authored paint.',sources,placements,
  r14MiddleFallBranches:'GK-R13-02 / HUM-R08-06: unequal forked amber valleys and narrowing light leaves follow the six existing root/crossing/inner native1026875 falls. Fine strands converge around each curl turn with unequal endpoints. Native1014947 fine long taper and1026875 S-turns visually checked. All original contours, roots, matrices, R10–R13 paint, crown/front curls and bows preserved; newly authored vector paint, no added native borrowing.',
  r13RootLocks:'GK-R12-02 / HUM-R08-06: unequal root valleys, split tapering reflected planes and fine fibres follow the two existing1026875 native root falls. All prior native mothers, masks, rigid placements, crown, bows and front curls retained. New authored vector paint only; strongest visible change is the long right root bend, not hidden left paint.',
  nativeBorrowing:'Complete1026875 side falls carry genuine air-facing contour, broad bend planes, split short returns and fibres together. Distinct rigid layers reconstruct Grok high twin falls and crossing hooks, not old wide authored tubes with paint pasted inside. Whole1014731 parted crown/temple curls and rear crown are recoloured without head/face scaling. Old six-lock silhouettes, artificial crown/cheek fibres and interior-patch fillers are no longer active.',
  palette:'Monotonic champagne-gold mapping; original local gradient matrices and paint order retained. R10 adds explicitly authored volume branches inside the unchanged native alpha of the four middle/inner falls.',
  r10MainFallVolume:'GK-R09-02 / HUM-R08-06: original1026875 native curves, complete paint, selection masks and four rigid placements retained; authored unequal amber valleys, short reflected branches and tapered fibres divide broad middle/inner light faces. Native1014731 curl-leaf and1026875 long turns visually compared. New authored paint is alpha-masked by each same native source, not a replacement outfit/hair candidate or stretched texture.',
  r11OuterLockBranches:'GK-R10-02 / HUM-R08-06: exposed outer bends left x20–43/y78–126 and right x99–125/y74–121 now have unequal branching amber valleys, narrow off-centre reflected faces and converging fine fibres. Original root, silhouette, native middle falls and all R10 volume remain intact. Visually compared1026875-482 long S returns and1014731-482 curl crossings; newly authored paint, no new native geometry borrowing.',
  r12MainRootVolume:'HUM-R08-06 / GK-R11-02: authored unequal amber valleys and staggered thin reflected fibres subdivide the two long native root falls, source stage left x43–53/y38–86 and right x80–91/y38–87 before their unchanged rigid placements. Full native1026875 contour/alpha, R10 middle falls, R11 exposed bends, crown, front curls and bows retained. No new native geometry borrowed.',
  authoredOuterPonytails:'R47 follows the p07 and A-pose outer curl silhouettes. Two continuous SVG locks run from the upper ponytail attachment into unequal curled ends. The warmer underside and a short broad light plane follow each actual turn. The inner 1026875 SWF forms, complete crowns and front curls retain their registered positions.',
  outerRootTaper:'R49 narrows both outer roots at the temple and grades their dark honey underside into the lower gold fall. Independent native front hair meets the same standard stage registration.',
  outerWaveLayering:'R56 preserves the original long curl contours and inserts one tapered secondary lock under each returning bend. Amber shadows and short champagne reflections follow the local overlaps.',
  outerWaveFibres:'R57 uses the directional, unequal highlights of native looks 06 and 09 as the paint reference. Each authored outer lock now has a broken satin highlight, narrow amber groove and converging tip fibres inside its existing curl outline.',
  waistCurlReturns:'R61 adds two unequal secondary returns based on the visible waist curls in p07 and the profile turnaround. The small curls leave narrow gaps behind their main waves, with muted amber undersides and short edge reflections.',
  r08FineStrands:'HUM-R08-06: split the two long outer light faces into unequal tapering branches and amber valleys. Authored fine fibres follow the same root/outer bend/inner return with unequal endpoints. Sources visually checked:1014731-482 shape0 p3.s2 and1026875-482 shape0 p6.s0; R07 native1028247-482/402 comparison. Existing root, outer envelope, mother groups and front crown/chest curls remain unchanged.',
  r09UpperStrands:'HUM-R08-06 continued: upper outer-pony light faces at y48–77 split into unequal leaves and fine strands but remain partly hidden by protected inner mothers. Exposed left return y102–123 and right outer bend y83–105 now have separate tapering reflected branches, amber valleys and broken fibres. Native1014731 curl-leaf and1026875 long-turn regions re-opened; current R08 native1002062/1017387/1012245 hair inspected. Same root, outer envelope and complete mother/crown groups; no new native curve borrowing.',
  authoredChestReturn:'R43 single front-chest end curl, based on p07. Its root overlaps the original light and shadow planes below the cheek; one rounded return extends across the white collar. The temple, ear, eyes and rear falls are protected.',
  limits:'Curved semantic attachment cuts must stay covered in isolated back/front and mixed contexts; source authenticity is not an automatic98 or90 score.'
 }};
}
