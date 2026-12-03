const p=(d,f,s='none',w=.2)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Complete one-tail silhouette: its broad root starts INSIDE the pelvis. The
// Hue-only correction20261110: blue tail moves slightly toward the selected reference indigo family; gradient light/dark structure is retained.
// lowered return joins the existing rising whale stem continuously; no low cap.
export function deepseekTail(){
 const d='M77 103C87 102.5 95.9 109.9 97.3 120.4C99.2 134.2 90 148.2 87.5 161.9C101 156.9 109 144 110.3 132.8C104 130 99.8 123.3 100.7 115.7C107 117.4 111.1 122.4 112.4 127.5C115.5 119.8 120 114.3 127.1 110.8C127 121.3 122.5 129.7 115.2 134.4C114.5 150.4 100.6 168 86.7 172C79.4 173.6 77.5 168.5 79.8 159.4C83 147 91 132.2 89.6 122C88.8 115.5 83.6 110.4 77.2 110Z';
 return `<g data-component="deepseek-complete-pelvic-whale-tail"><defs><linearGradient id="ds-tail-root-turn" gradientUnits="userSpaceOnUse" x1="84" y1="126" x2="98" y2="129"><stop stop-color="#292f5b"/><stop offset=".42" stop-color="#465783"/><stop offset=".74" stop-color="#7188b2"/><stop offset="1" stop-color="#39446f"/></linearGradient><linearGradient id="ds-tail-stem-return" gradientUnits="userSpaceOnUse" x1="100" y1="147" x2="110" y2="151"><stop stop-color="#566c9b"/><stop offset=".52" stop-color="#798eb7"/><stop offset="1" stop-color="#343e6a"/></linearGradient><linearGradient id="ds-tail-left-fluke" gradientUnits="userSpaceOnUse" x1="101" y1="124" x2="110" y2="121"><stop stop-color="#2e3765"/><stop offset=".57" stop-color="#6e88ad"/><stop offset="1" stop-color="#3d4c7c"/></linearGradient><linearGradient id="ds-tail-right-fluke" gradientUnits="userSpaceOnUse" x1="114" y1="121" x2="125" y2="126"><stop stop-color="#354371"/><stop offset=".53" stop-color="#6882a8"/><stop offset="1" stop-color="#303861"/></linearGradient><clipPath id="ds-tail-whole-volume-boundary">${p(d,'white')}</clipPath></defs>`+
 p(d,'#343b6c','#2a2e57',.38)+
 '<g clip-path="url(#ds-tail-whole-volume-boundary)">'+
 p('M77.5 104C87.5 104.2 95.7 111.9 95.6 122.7C95.5 136.8 85.8 151.1 83.4 163.3C82.5 168.4 85 170.2 88.8 168.8C101.6 163.4 111.1 147.4 111.9 132.2L114.1 133.1C112.4 150.4 101.6 166.7 87.5 171.1C81.9 172.6 79.9 168.2 81.9 160.6C85 147.8 93.2 132.3 91.9 122.4C91.1 114.8 85.3 109.1 77.5 108.6Z','url(#ds-tail-root-turn)')+
 p('M83.2 170C97.6 164.9 108.1 151.3 110.9 136.2C111.3 133.6 110.8 131.3 108.9 128.8C111.2 129.8 113.7 132 113.7 135.3C111.9 151.3 100.6 166.9 86.6 171.2C84.6 171.8 83.7 171.4 83.2 170Z','url(#ds-tail-stem-return)')+
 p('M100.8 116C105.8 118.7 109.7 123.3 112.4 129.8L112.8 133C107.2 131 101.8 124.6 100.8 116Z','url(#ds-tail-left-fluke)')+
 p('M113 129.13C117.34 120.9 121.63 115.41 126.32 112.34C125.65 121.37 121.51 128.55 115.27 132.73L113.68 134.04C114.15 132.2 113.86 130.6 113 129.13Z','url(#ds-tail-right-fluke)')+
 p('M123.92 114.78C122.47 117.37 121.06 119.39 119.28 121.56C121.81 120.05 123.41 117.31 123.92 114.78Z','#8da2bf')+
 p('M112.97 128.76C113.92 130.37 114.01 131.64 113.68 134.04L112.35 135.17C113.03 132.5 112.79 130.54 112.97 128.76Z','#293660')+
 p('M101.3 117.1C102.8 123.6 106.8 129.6 111.9 132.9L111.3 134C105.5 131.7 101 125.2 101.3 117.1Z','#252d58')+
 p('M126.6 112.7C125.8 122.4 121.4 130.2 114.7 134L113.5 139C113.7 135.9 114.6 133.4 117 131.2C122.1 126.8 125.4 120.1 126.6 112.7Z','#293360')+
 p('M83.6 156.8C81.4 162.5 80.9 167.6 83.4 170.2C80.2 169 80.2 163.3 83.6 156.8Z','#252b54')+
 '</g></g>';
}
