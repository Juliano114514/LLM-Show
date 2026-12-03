import {path as p,line as l,clip} from '../../fashion-brushwork.mjs';
import {namespace} from '../../fashion-character.mjs';

// Dedicated standard-pose distal arm. A single curved outer contour spans the
// forearm, tapered wrist, palm and unequal curled fingertips. Complementary
// clips partition that SAME paint into body/hand/glove layers without adding
// a stroked wrist seam. Native target-compatibility hands are never modified.
export function qwenStandardGrip(){
 // R15: expand only the hypothenar heel and thumb mound. Finger endpoints,
 // fan grip, y86 partition, wrist and the entire forearm remain fixed.
 const outline='M41.7 109.6C40.4 105 40.8 100.3 41.7 96.1C42.5 91.7 42.5 87.6 42.8 84.1C41.05 83.35 40.95 81.25 42.35 79.25C43.2 78.1 44.4 77.5 45 76.8C45.5 75.6 45.7 74.2 46.7 73.4C48 72.4 50.4 71.7 51.5 72C52.4 72.3 52.6 73.3 52.2 74.3L51.3 76.1C51 76.8 50.2 76.9 49.9 76.2C49.8 75.7 50.3 74.8 50.3 74.4C49.7 74.6 48.9 75.2 48.4 76.1C48.1 76.7 48.2 77.2 48.8 77.5C49.8 77.4 51 76.5 51.8 76.8C52.7 77.1 52.9 78.1 52.4 78.9C52.1 79.5 51.5 80.1 50.9 80.5C51.08 81.8 50.4 82.8 49.65 83.02C49.13 83.12 48.72 82.75 48.5 82.4C47.9 83.4 47.5 85.7 47.2 88C47.1 96 47.8 101.8 47 106.7C46.3 110.8 43.9 112.9 42.2 111.2C42 110.8 41.8 110.2 41.7 109.6Z';
 const full=`<defs><linearGradient id="qw-standard-continuous-skin" x1="42" y1="87" x2="51" y2="83" gradientUnits="userSpaceOnUse"><stop stop-color="#ffead4"/><stop offset=".42" stop-color="#fff0df"/><stop offset="1" stop-color="#ffdec0"/></linearGradient><radialGradient id="qw-standard-palm-cushion" cx="46.5" cy="79.4" r="6.2" gradientUnits="userSpaceOnUse"><stop stop-color="#fff2e3"/><stop offset=".55" stop-color="#ffe8cf"/><stop offset="1" stop-color="#f9ceac"/></radialGradient></defs>`+
  p(outline,'url(#qw-standard-continuous-skin)','#f3a47f',.42)+
  p('M42.8 82.9C42.2 81.5 43.2 79.8 44.6 78.6C46 77.3 47.6 75.7 49 75.3C50 75.3 50.6 76.1 50.2 77.2C49.4 78.7 47.6 80 46.8 82C45.9 83.7 45.8 85.1 46 85.7C44.5 85.6 43.2 84.3 42.8 82.9Z','url(#qw-standard-palm-cushion)')+
  p('M42.35 79.8C41.35 81.35 41.7 83.18 43.22 84.05C44.38 84.78 46.12 85.13 47.16 83.83L47.5 82.7C45.86 84.13 43.22 82.97 42.35 79.8Z','#e9b99a')+
  p('M43.02 79.66C44.03 78.44 45.15 77.89 46.47 77.46C45.31 78.66 44.92 80.27 45.39 81.45C45.74 82.21 46.34 82.44 46.8 82.52C45.19 83.04 42.58 81.74 43.02 79.66Z','#fff2e2')+
  p('M47.29 79.71C48.49 79.15 49.79 79.41 50.27 80.32C50.58 81.05 50.18 82.19 49.57 82.41C49.03 82.57 48.81 81.9 48.91 81.33C48.95 80.54 48.15 80.01 47.29 79.71Z','#f6d1b2')+
  p('M44.1 79.4C44.5 78.5 45.7 77.6 46.7 77.1C46.2 78.2 45.7 79.4 45.8 80.3C45.4 81.1 44.5 80.5 44.1 79.4Z','#fff3e4')+
  p('M42.1 96.2C42.9 92.2 43.2 87.6 43.4 85.4C44 86.4 44.4 87.4 44.3 89.1C44.2 94.8 43.2 98.2 42.7 101.5C42.1 104.9 42.3 108.4 43.1 110C41.4 108.2 41.3 102.1 42.1 96.2Z','#fedbbb')+
  p('M46.8 74.3C48.1 73.2 50.1 72.6 51.2 72.7C50.9 73.4 48.7 73.4 47.6 74.5Z','#fff4e5')+
  p('M45.3 80.7C46.1 79.2 47.2 77.9 48.6 77.5C49.7 77.3 50.6 76.9 51.1 77.1C51.6 77.5 51.3 78.3 50.7 78.7C49.8 79.2 48.7 79.3 48 80.1C47.2 80.9 46.4 81.8 45.4 81.9Z','#ffe8d2')+
  p('M48.63 74.72C49.29 74.06 50.11 73.8 50.48 73.86C50.91 73.94 50.94 74.21 50.63 74.55C49.91 74.97 49.51 75.51 49.2 75.94C48.75 76.28 48.3 76.15 48.38 75.75C48.42 75.34 48.47 75.03 48.63 74.72Z','#fee0c5')+
  p('M47.12 79.6C48.09 78.61 49.04 78.47 50.29 77.79C50.83 77.49 51.28 77.38 51.49 77.6C51.59 77.84 51.34 78.22 50.92 78.47C49.66 79.22 48.41 79.12 47.49 80.07Z','#fff3e5')+
  l('M46.4 81.25C47.04 80.31 47.72 79.57 48.64 79.26C49.5 78.97 50.6 78.78 51.23 78.12','#b88270',.28)+
  l('M48.45 76.55C48.05 76.24 48.42 75.38 48.95 75.02M48.85 81.08C49.2 80.58 49.92 80.24 50.43 79.75','#bd8b7a',.24)+
  l('M44.1 83C45.3 82.1 45.7 81.1 45.9 80.1','#e8b89b',.14,'opacity=".72"');
 const forearm=clip('qw-standard-distal-arm','M0 86H140V226H0Z',namespace(full,'qw-continuous-forearm'));
 const bare=clip('qw-standard-distal-hand','M0 0H140V86H0Z',namespace(full,'qw-continuous-hand'));
 return {full,bare,forearm,frontRegion:'M45.6 70H58V82.8H48V84H45.6Z',outline,interfaceY:86};
}

// In the lowered hand the native parcel changes width abruptly in mid-wrist.
// Keep its upper forearm at the sleeve interface and turn the new wrist,
// palm heel and hanging fingers in one uninterrupted silhouette below it.
export function qwenBagGrip(nativeHand){
 const proximal=`<defs><linearGradient id="qw-bag-forearm-blend" gradientUnits="userSpaceOnUse" x1="0" y1="113.5" x2="0" y2="118"><stop stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="qw-bag-forearm-proximal" maskUnits="userSpaceOnUse" x="87" y="100" width="28" height="40"><rect x="87" y="100" width="28" height="40" fill="url(#qw-bag-forearm-blend)"/></mask></defs><g mask="url(#qw-bag-forearm-proximal)">${nativeHand}</g>`;
 const outline='M96 113C96.7 114.8 97.5 117 98.3 119.1C98.85 120.62 99.57 121.65 100.34 122.85C101.36 124.45 102.67 125.63 103.09 127.3C103.34 128.26 102.95 129.63 103.05 130.37C103.15 131.28 103.84 131.51 104.39 130.88C105.05 130.16 105.12 128.83 105.33 128.03C106 128.32 106.36 129.04 106.4 129.77C106.46 130.99 105.51 132.13 105.5 133.34C105.49 134.29 106.3 134.62 106.95 133.93C107.34 133.57 107.82 132.9 108.11 132.35C108.01 133.3 108.86 133.64 109.44 133.07C109.94 132.57 110.13 131.91 110.31 131.39C110.77 131.44 111.29 130.74 111.39 130.17C111.6 129.24 111.54 128.15 111.06 127.06C110.4 125.53 109.27 124.59 107.62 123.52C105.88 122.39 104.4 121.01 103.31 119.36C102.11 117.66 101.36 115.81 100.5 113Z';
 const planes=p('M96.8 115.4C97.7 118.04 98.31 120.66 100.04 122.71C101.35 124.4 103.19 125.64 103.64 127.45C103.87 128.64 103.54 129.66 103.43 130.02C103.05 128.61 103.01 127.6 101.55 126.03C99.64 124.01 98.24 120.99 97.56 118.66Z','#ffdfc4')+
  p('M101.11 117.04C102.34 120.84 104.25 122.04 107 124.19C108.05 125.01 109.33 126.08 109.57 127.64C108.73 126.54 107.04 125.9 105.95 125.09C103.72 123.4 101.72 120.5 101.11 117.04Z','#fff3e4')+
  p('M104.37 126.92C105.14 126.98 105.97 127.88 106.23 128.69C106.65 129.76 106.39 130.86 105.98 131.68C106.17 130.32 105.9 129.36 105.31 128.6C105.24 129.53 104.87 130.55 104.29 130.86C104.51 129.49 104.47 128.25 104.37 126.92Z','#dfa986')+
  l('M103.21 124.11C104.15 124.63 104.89 126.33 105.33 128.03M108.11 132.35C108.65 131.32 108.66 130.35 108.65 129.24M110.31 131.39C110.45 130.63 110.46 129.79 110.29 129.16','#b88775',.25)+
  l('M104.15 127.98Q104.27 129.35 103.83 130.11M106.84 125.84Q108.08 126.34 108.45 127.08','#f4cbb2',.19);
 const skin=p(outline,'#ffecd9')+clip('qw-bag-palm-planes',outline,planes)+l(outline,'#f5a47f',.61);
 return clip('qw-bag-wrist-distal','M0 113.4H140V226H0Z',skin)+proximal;
}
