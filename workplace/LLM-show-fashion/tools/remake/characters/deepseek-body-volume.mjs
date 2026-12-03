// R12: same-edition shoulder sphere/thorax blocks and signed native-body-1,
// -8, -9 shoulder/armpit paint, ROI(45,52,44,37). New interior paint only.
const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
export function shoulderSphere(){
 return `<g data-component="deepseek-r12-rounded-deltoid"><defs>
 <linearGradient id="ds-r12-deltoid-base" gradientUnits="userSpaceOnUse" x1="49" y1="61" x2="56" y2="64"><stop stop-color="#f7c7ac"/><stop offset=".45" stop-color="#ffecd9"/><stop offset="1" stop-color="#ffecd9"/></linearGradient>
 <linearGradient id="ds-r12-deltoid-turn" gradientUnits="userSpaceOnUse" x1="50" y1="61" x2="54" y2="63"><stop stop-color="#f4c3a7"/><stop offset=".63" stop-color="#f9dbc2"/><stop offset="1" stop-color="#ffecd9"/></linearGradient>
 </defs>`+
 p('M51.63 56.98C49.92 58.67 49 61.63 49.04 64.78C49.04 68.44 49.48 72.21 50.12 75.21L52.5 75.92C51.17 70.93 51.5 66.88 52.33 63.64C53.23 60.06 55.23 57.78 57.65 57.1C55.64 55.87 53.28 55.57 51.63 56.98Z','url(#ds-r12-deltoid-base)')+
 p('M52.19 57.3C50.74 59.36 50.29 62.04 50.5 64.61C50.74 67.12 51.31 69.25 51.98 70.69C50.35 69.13 49.9 66.99 49.94 64.32C49.96 61.27 50.66 58.66 52.19 57.3Z','url(#ds-r12-deltoid-turn)')+
 p('M52.55 57.57C51.74 58.8 51.33 60.14 51.34 61.41C52.18 60.72 53.28 59.11 54.39 58.58C54.88 58.32 55.31 57.93 55.5 57.46C54.6 57.01 53.47 57.11 52.55 57.57Z','#fff4e6')+
 p('M53.39 64.56C53.18 66.87 53.56 68.54 54.48 69.74C54.64 68.09 55.27 66.72 55.96 65.89C55.67 64.98 54.7 64.44 53.39 64.56Z','#f9d6bd')+'</g>';
}
export function chestShortPlanes(){
 return `<g data-component="deepseek-r12-chest-side-short-volume"><defs>
 <linearGradient id="ds-r12-chest-side" gradientUnits="userSpaceOnUse" x1="54.2" y1="63" x2="57.1" y2="65"><stop stop-color="#f7c7ac"/><stop offset=".62" stop-color="#f9ddc5"/><stop offset="1" stop-color="#ffecd9"/></linearGradient>
 <linearGradient id="ds-r12-subclavicle" gradientUnits="userSpaceOnUse" x1="78" y1="61.7" x2="79" y2="64"><stop stop-color="#ffecd9"/><stop offset=".6" stop-color="#f9d6bd"/><stop offset="1" stop-color="#ffecd9"/></linearGradient>
 </defs>`+
 p('M56.6 59.8C55.3 62.1 54.86 65.39 55.5 68.87C54.49 67.8 54.13 65.5 54.51 63.16C54.85 61.43 55.58 60.25 56.6 59.8Z','url(#ds-r12-chest-side)')+
 p('M77.05 61.82C78.98 61.68 80.41 62.47 81.25 63.6C79.82 63.33 78.47 63.41 77.65 63.77C77.24 63.3 77.02 62.49 77.05 61.82Z','url(#ds-r12-subclavicle)')+'</g>';
}
