import {path as p,line as l,group} from '../../fashion-brushwork.mjs';
const g=(name,s)=>group('gemini-round5-'+name,s);

// Broad fur groups follow the SAME S-axis. Each has a convex face and an
// occluded return; downstream groups are painted first under upstream roots.
export function geminiTailFurOverlap(){
 const defs='<defs><radialGradient id="gemini-r5-tail-soft-lobe" cx=".3" cy=".34" r=".85"><stop stop-color="#e3c3ee"/><stop offset=".38" stop-color="#c9ace0"/><stop offset=".72" stop-color="#aa8fcb"/><stop offset="1" stop-color="#8c76b5"/></radialGradient><linearGradient id="gemini-r5-tail-swept-lobe" x1=".35" y1="0" x2=".7" y2="1"><stop stop-color="#9395cc"/><stop offset=".33" stop-color="#cbc2e9"/><stop offset=".58" stop-color="#b7a5dd"/><stop offset="1" stop-color="#8d7dbd"/></linearGradient><linearGradient id="gemini-r5-tail-fold-under" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#7772ac" stop-opacity=".1"/><stop offset=".7" stop-color="#8e76b5"/><stop offset="1" stop-color="#b697d3"/></linearGradient></defs>';
 const tip=g('curled-tip-fur-overlap',
  p('M35.9 174C35.4 181.6 39.4 185.9 46 187.2C48.2 188 50.1 187.3 52.4 186.5C50.3 189.4 46.3 189.3 43.5 187.9Q43.9 190.1 45.4 191.1C39.9 190.5 36.2 187.3 34.8 183C33.6 179.9 34.5 177.2 35.9 174Z','url(#gemini-r5-tail-soft-lobe)')+
  p('M36 181.8C39.2 186.2 42.6 187.5 46.3 187.7Q48.1 188.4 50.1 188C47.4 189.3 44.9 188.5 42.4 187.8L43.6 189.6C39.9 188.3 37.7 185.9 36 181.8Z','#987bc0','none',0,'opacity=".65"')+
  p('M36 177.9C37.5 182.6 40.1 184.9 44.3 185.9C42.7 186.6 40.9 186.4 39.5 185.4C37.1 183.6 36.1 181 36 177.9Z','#e0bde9','none',0,'opacity=".76"'));
 const curl=g('deep-curl-fur-overlap',
  p('M44.3 158.5C39 163.8 35.7 171.4 36.9 177.6C37.5 180.2 39.2 182.1 41.3 183.8C37.7 183.3 34.7 181.5 33.8 178.5C33 176.1 33.7 172.9 34.6 170.3L33.4 172.2C34.6 166.1 39 160.6 44.3 158.5Z','url(#gemini-r5-tail-soft-lobe)')+
  p('M40.1 164.2C37.3 170 36.8 176.5 39.5 180.8C37.1 180 35.9 178 35.7 175.7C35.4 171.6 37.3 167.3 40.1 164.2Z','#b797d2')+
  p('M34.4 173.7C34.2 177.7 36.5 181 40.2 182.2L41.3 183.8C37.1 183.5 34.4 181.4 33.8 178.5Q33.2 176.1 34.4 173.7Z','url(#gemini-r5-tail-fold-under)')+
  l('M37 166.8C35.6 170.2 35.1 172.5 35.3 175.4','#e2c4ee',.14));
 const turn=g('mid-turn-fur-overlap',
  p('M60.2 151.1C52 151.7 42.3 157.8 37.6 165.3L35.9 169.2C38 167.6 39.2 167.1 41.4 166.6L40.2 168.3C45 163.3 50 162 54 158.5C57 156.5 58.7 153.4 60.2 151.1Z','url(#gemini-r5-tail-swept-lobe)')+
  p('M40.9 163.9C45.1 159.8 50.7 158.4 55.1 155.6C52.3 160 46.7 162.2 42.9 165.8L40.2 168.3L41.4 166.6L38.3 167.4Q39.1 165.5 40.9 163.9Z','url(#gemini-r5-tail-fold-under)')+
  p('M55.3 152.9C50.6 154.6 45.8 157.5 43.7 161C48.9 157.1 52.5 156.6 55.3 152.9Z','#d0b7e5','none',0,'opacity=".78"'));
 const sweep=g('swept-mid-fur-overlap',
  p('M77.8 141.8C75.4 147.2 69.4 149.9 62.7 151.4C59.4 152.6 56.8 153.6 53.8 155.6Q57.7 154.9 59.9 155.2L58.5 157.2C65.6 154.4 70.5 154.1 75 150.5C77 148.8 78.3 145 77.8 141.8Z','url(#gemini-r5-tail-swept-lobe)')+
  p('M59.4 154.1C65 153.5 70.7 152.6 75.5 148.9C73.5 152.4 67.9 155.9 61.7 156.6L58.5 157.2C59.8 156.2 59.9 155 59.4 154.1Z','url(#gemini-r5-tail-fold-under)')+
  p('M76.4 144.7C73 148.3 68.5 150 64.4 151.8C67.8 151.7 71 150.4 73.5 148.9C75 147.6 75.9 146.2 76.4 144.7Z','#d3c7ec','none',0,'opacity=".65"')+
  l('M70.6 150.9C67.4 152.4 64.4 152.5 61.8 153.7','#e0c9ee',.14));
 return defs+tip+curl+turn+sweep;
}

export const geminiRound5Provenance={source:'R36 targeted Gemini surface repair',use:'Four authored soft fur groups with convex faces and occluded returns follow the same continuous S-axis, painted downstream-to-upstream. No native hair paint parcels are pasted into the tail. Complete ear, cloth/skirt/shoe design and hue families are retained. Standard wrist and temple-root repairs are documented in the anatomy/hair sources.'};
