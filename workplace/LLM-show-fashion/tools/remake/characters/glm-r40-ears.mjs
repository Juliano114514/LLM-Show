import {namespace} from '../../fashion-character.mjs';
import {clip, group, line, path} from '../../fashion-brushwork.mjs';

// Both profiles use the same local paint coordinates. The far ear rolls
// outward earlier, while the nearer tip hangs below its folded undercoat.
const nearOutline='M61 22.6C57.61 20.79 54.31 20.95 51.32 22.14C50.51 22.46 49.9 22.91 49.09 23.57C48.94 23.53 49.01 23.32 49.19 23.08C47.13 23.44 45.54 24.92 44.6 26.03C44.45 26.09 44.47 25.74 44.67 25.44C42.3 26.62 41.74 29.18 40.25 30.62C39.91 30.96 39.9 31.11 40.28 31.18C41.47 31.29 42.42 30.7 43.2 30.07C43.31 30.53 42.96 31.08 42.66 31.41C44.28 31.65 45.24 31.01 46.24 30.49C46.22 30.88 46.11 31.2 45.8 31.62C47.11 31.4 48.18 32.1 49.28 32.12L48.98 32.61C50.18 32.48 50.93 32.83 51.91 32.65C55.29 32.02 58.68 26.94 61 22.6Z';
const farOutline='M61 21.99C58 20.72 55.66 20.98 53.37 21.67C52.17 22.02 51.12 22.7 50.09 23.55C49.89 23.5 50 23.15 50.25 22.92C48.16 23.35 47.17 24.3 46.24 25.51C45.99 25.58 46.08 25.21 46.27 24.95C44.19 25.76 42.9 27.28 42.01 28.57C41.59 29.09 41.14 29.55 40.62 29.87C40.33 30.18 40.42 30.34 40.88 30.35C41.68 30.37 42.61 30.02 43.43 29.37C43.44 29.78 43.19 30.31 42.79 30.67C44.09 30.81 45.23 30.23 46.29 29.87C46.29 30.25 46.12 30.56 45.92 30.86C47.09 30.77 47.83 31.18 48.82 31.31L48.61 31.64C49.71 31.49 50.65 32.03 51.53 31.85C54.9 31.16 58.77 26.25 61 21.99Z';
const nearReturn='M40.25 30.62C42.45 29.98 43.97 28.74 46.01 27.68C49.62 25.81 55.37 24.31 60.2 23.86C58.48 27.77 54.55 31.36 51.91 32.65C47.72 32.35 43.97 31.51 40.25 30.62Z';
const farReturn='M40.62 29.87C42.61 29.27 44.21 28.16 46.55 26.99C50.21 25.21 55.4 24.01 60.06 23.8C58.27 27.23 54.43 31.01 51.53 31.85C47.32 31.19 44.02 30.4 40.62 29.87Z';
const undercoat='M44.1 29.71C46.18 29.48 47.81 28.78 49.28 28.03L49.12 28.53C50.27 28.19 51.16 27.46 52.17 27.02L52.07 27.48C53.28 27.05 54.21 26.57 55.53 26.41C54.96 28.45 53.05 30.65 51.21 31.57L51.37 31.02C50.75 31.25 50.44 31.37 49.93 31.29L50.08 30.97C49.12 31.09 48.57 30.75 47.86 30.52L48.12 30.3C46.64 30.47 45.22 30.08 44.1 29.71Z';
const defs=`<defs>
 <linearGradient id="glm-ear-round-coat" gradientUnits="userSpaceOnUse" x1="48" y1="23" x2="49" y2="32">
  <stop stop-color="#393643"/><stop offset=".44" stop-color="#2d2b37"/><stop offset="1" stop-color="#3d3a4a"/>
 </linearGradient>
 <linearGradient id="glm-ear-fold-back" gradientUnits="userSpaceOnUse" x1="43" y1="26" x2="50" y2="32">
  <stop stop-color="#353342"/><stop offset=".48" stop-color="#575463"/><stop offset="1" stop-color="#3f3e4c"/>
 </linearGradient>
 <linearGradient id="glm-ear-guard-sheen" gradientUnits="userSpaceOnUse" x1="43.7" y1="27.3" x2="56" y2="23.3">
  <stop stop-color="#484554" stop-opacity="0"/><stop offset=".47" stop-color="#676274" stop-opacity=".56"/><stop offset=".76" stop-color="#514b60" stop-opacity=".35"/><stop offset="1" stop-color="#403d4f" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="glm-ear-silver-undercoat" gradientUnits="userSpaceOnUse" x1="44" y1="28.2" x2="56" y2="30.4">
  <stop stop-color="#767184"/><stop offset=".33" stop-color="#9692a2"/><stop offset=".58" stop-color="#bcb6c6"/><stop offset=".74" stop-color="#a29cac"/><stop offset="1" stop-color="#6b677a"/>
 </linearGradient>
 <linearGradient id="glm-ear-crown-occlusion" gradientUnits="userSpaceOnUse" x1="51" y1="27" x2="59.7" y2="29.7">
  <stop stop-color="white"/><stop offset=".28" stop-color="white"/><stop offset=".73" stop-color="white" stop-opacity=".53"/><stop offset="1" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <mask id="glm-ear-hair-overlap" maskUnits="userSpaceOnUse" x="37" y="19" width="26" height="16">
  <path d="M37 19H63V35H37Z" fill="url(#glm-ear-crown-occlusion)"/>
 </mask>
 <linearGradient id="glm-ear-root-fade" gradientUnits="userSpaceOnUse" x1="53.8" y1="24.2" x2="57.1" y2="33">
  <stop stop-color="#211f2b" stop-opacity=".69"/><stop offset=".46" stop-color="#2c2936" stop-opacity=".42"/><stop offset="1" stop-color="#34313d" stop-opacity="0"/>
 </linearGradient>
</defs>`;

function paintedEar(outline,returnFace,rootShadow){
 const guardHair=path('M42.23 29.28C43.93 27.37 45.89 26.26 48.25 25.57C47.06 26.38 46.34 26.97 45.51 27.3C46.05 27.16 46.55 27.1 46.91 26.89C46.11 27.86 44.46 28.86 42.23 29.28ZM47.85 25.37C50.09 23.49 52.88 22.84 55.04 23.23C53.48 23.69 52.21 24.31 51.3 24.84C50.3 24.88 48.92 25.07 47.85 25.37Z','url(#glm-ear-guard-sheen)')+
  path('M43.92 29.62C46.48 28.54 48.27 27.18 49.52 26.16C51.12 24.93 54.18 24.08 57.39 24.08C55.28 24.69 53.86 25.27 52.42 26.1C52.95 26.07 53.34 25.98 53.71 25.86C52.74 27.1 51.25 27.88 49.93 28.45C50.23 28.15 50.43 27.84 50.52 27.55C48.83 28.3 46.55 29.48 43.92 29.62Z','#211f2a','none',0,'opacity=".66"')+
  line('M42.7 29.46C44.01 28.96 44.53 28.26 45.18 27.67M47.32 26.1C48.11 25.5 49.15 25.06 50 24.78','#8b8396',.14,'stroke-opacity=".38"');
 const paleHair=path('M45.2 29.16C47.12 29.1 48.2 28.55 49.44 28.22C48.88 28.69 48.12 29.13 47.45 29.32C48.51 29.34 49.3 28.97 50.55 28.35C49.92 29.08 49.2 29.68 48.26 29.99C47.28 29.93 46.24 29.58 45.2 29.16Z','#d6d1df','none',0,'opacity=".47"')+
  path('M48.29 30.26C50.32 29.76 51.04 28.76 52.4 28.15C52.19 28.53 52.06 28.77 51.72 29.11C52.81 28.55 53.59 27.73 54.46 27.45C54.08 28.44 53.17 29.48 52.19 30.01C52.24 29.75 52.27 29.58 52.34 29.44C51.58 30.29 50.83 30.51 50.04 30.68L50.26 30.29C49.55 30.47 48.96 30.45 48.29 30.26Z','#eee9f2','none',0,'opacity=".69"');
 const tipHair=path('M40.13 30.98C41.8 30.32 42.27 29.18 43.96 28.44C43.48 29.29 43.03 29.66 42.51 30.09C43.19 29.93 43.81 29.68 44.24 29.4C43.75 30.31 42.42 31.19 40.13 30.98Z','#444252','none',0,'opacity=".64"');
 const root=path('M59.93 22.58C57.28 22.03 54.82 23.8 52.62 25.56C54.07 25.18 55.16 24.32 56.47 24.27C55.83 25.98 54.87 27.65 53.55 28.84C54.85 28.58 55.88 27.61 56.42 26.8C56.19 28.77 55.46 30.39 54.68 31.37C55.81 31.02 56.36 30.42 57.05 29.56C57.02 30.74 56.77 31.85 56.34 32.93C58.26 31.7 59.05 28.79 59.49 26.46C59.79 25.08 59.93 23.65 59.93 22.58Z','url(#glm-ear-root-fade)');
 return defs+path(rootShadow,'url(#glm-ear-root-fade)','none',0,'opacity=".52"')+'<g mask="url(#glm-ear-hair-overlap)">'+path(outline,'url(#glm-ear-round-coat)')+clip('glm-ear-rounded-envelope',outline,
  path(returnFace,'url(#glm-ear-fold-back)')+
  path(undercoat,'url(#glm-ear-silver-undercoat)')+clip('glm-ear-undercoat-locks',undercoat,paleHair)+guardHair+tipHair)+'</g>'+root;
}

export function glmR40Ears(){
 const left=paintedEar(nearOutline,nearReturn,'M57.8 25.08C57 28.43 55.78 31.76 53.63 33.82C54.25 31.26 54.28 29.21 55.43 26.75Z');
 const right=namespace(paintedEar(farOutline,farReturn,'M58.87 23.8C58.29 27.47 57.08 29.65 55.32 31.08C55.9 29.18 56.26 26.91 56.07 25.64Z'),'glm-r60-reflected');
 return group('glm-r60-drooping-fox-ears',
  group('glm-r60-left-fox-ear',left)+
  group('glm-r60-right-fox-ear',right,'translate(140.1 -.8) scale(-1 1)'));
}
