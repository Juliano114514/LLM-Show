// R14 matte navy short returns, informed by 1031454-442 shape0 p19.s0
// and 1001072-442 shape0 p0.s13. Existing corset outline and buttons remain.
const p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
export function waistPressure(corset){
 return `<g data-component="deepseek-r14-side-compressed-corset-folds"><defs><clipPath id="ds-r14-corset-pressure-clip">${p(corset,'#fff')}</clipPath></defs><g clip-path="url(#ds-r14-corset-pressure-clip)">`+
 p('M59.63 87.8C60.8 90.25 64.64 92.27 68.9 92.6C65.74 92.97 62.1 91.83 60.64 90.54C60.1 89.68 59.9 88.77 59.63 87.8Z','#20364f')+
 p('M60.8 90.28C63.26 92.14 65.72 92.58 68.9 92.6C66.24 93.41 62.62 92.65 60.8 90.28Z','#526d88')+
 p('M60.61 92.45C62.08 93.43 64.05 94.24 66.74 94.58C64.23 94.94 61.9 94.65 60.36 93.85Z','#1f354f')+
 p('M61.41 94.01C63.24 94.96 65.06 95.16 67.06 94.85C65.81 95.59 63.17 95.72 61.41 94.01Z','#4c6783')+
 p('M80.8 88.6C79.58 90.35 76.25 91.47 73.11 91.94C76.59 92.19 79.7 91.56 81.4 90.48Z','#1c324d')+
 p('M80.3 90.62C78.24 92.13 76.02 92.45 73.86 92.27C76.4 93.09 79.17 92.73 80.76 91.61Z','#536f8b')+
 p('M81.82 92.04C79.88 93.92 77.28 94.76 74.66 94.88C77.73 95.26 80.29 94.69 82.54 93.52Z','#263e5b')+
 `<path d="M61.56 91.22Q63.65 92.48 65.96 92.79M78.08 92.28Q79.67 91.95 80.3 91.28M78.46 94.72Q80.57 94.35 81.43 93.68" fill="none" stroke="#8296aa" stroke-width=".1" stroke-linecap="round"/>`+'</g></g>';
}
