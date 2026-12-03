import {clip, group, line, path} from '../../fashion-brushwork.mjs';

const ink = '#fd9e66';
const skin = '#ffecd9';
const warm = '#ffdbc4';
const light = '#fff4e8';

export const geminiStandardAnkles = {
  support: {x: 64.7, y: 201, angle: -2},
  lifted: {x: 89.3, y: 178.4, angle: -29},
};

function skinVolume(id, silhouette, returnPlane, diffuseLight, detail, rear = false) {
  return group('gemini-standard-' + id, `<defs>
    <linearGradient id="gemini-${id}-skin" x1="0" y1=".42" x2="1" y2=".48">
      <stop stop-color="${warm}"/><stop offset=".33" stop-color="${skin}"/>
      <stop offset=".66" stop-color="${rear ? skin : light}"/><stop offset="1" stop-color="${warm}"/>
    </linearGradient>
  </defs>` + path(silhouette, `url(#gemini-${id}-skin)`) +
    clip('gemini-' + id + '-surface', silhouette,
      path(returnPlane, '#f5bc9e', 'none', 0, 'opacity=".39"') +
      path(diffuseLight, light, 'none', 0, 'opacity=".56"')) +
    path(silhouette, 'none', ink, .76) + line(detail, '#dca785', .28));
}

export function geminiStandardLegs() {
  // The lift starts high at the knee. Its foreshortened calf exits to the right
  // of the planted calf, with both thighs overlapping inside the shorts.
  const lifted = 'M75.1 113.1C78.3 111.9 81.6 114.4 81.8 118.6C81.4 126.9 78.2 135.3 75.6 141.6C74.8 143.4 74.9 145.2 76 147C79.1 151.4 83.2 156.1 85.7 161.4C88.4 167 89.6 172.9 91.4 177C93 179.4 94 182.9 93.9 186.1C94 188.1 94.8 190 94.3 191.6C93.9 192.8 92.9 193.5 91.6 193.6C90.5 194.2 89.5 194.2 88.4 193.9C87.7 194 86.8 193.7 86.4 193C85.3 192.3 85.5 190.7 86 189.3C86.8 186.5 86.7 184.4 86 182.2C85.2 179.6 84.2 176.8 83 174.1C80.8 169.5 77.7 164.8 74.5 160.6C71.9 156.9 69.4 153 68.2 150.1C67.2 147.8 67.8 144.5 69 141.3C71.5 134.3 72.1 125.8 71.8 119C71.8 116.2 73 114.4 75.1 113.1Z';
  const liftedReturn = 'M79.3 115C79.1 125.2 75.4 135 72.9 142.4C71.2 146.4 72.3 149.3 74.5 152.7C77.6 157.8 81.7 163.1 83.6 168.5C85.2 173 86 177 87.7 180.9C89 184.1 88.5 187.2 87.3 190.4C87.1 191.7 87.2 192.9 88 194.2L84.3 194.9L84.4 181.8L76.9 166.4L66.9 152.7L66.7 144.2L72 113.6Z';
  const liftedLight = 'M78.6 123.9C78.2 131 75.9 136 74.6 140.9C73.6 144.4 74 146.6 76.5 149.5C80.4 154.4 83.8 160.2 85.9 166C87.5 170.7 87.8 174.4 88.6 177C85.7 173.4 84.5 168.9 82.7 165.3C79.9 159.3 75.3 153.9 73 149.7C71.4 146.9 71.7 144.5 72.6 141.5C74.7 134.3 76.1 128.4 78.6 123.9Z';
  const liftedDetail = 'M70.4 146.5C71.3 145.6 72.6 145.2 73.6 145.5M88.3 190.4Q87.9 192 88.4 193.5M90.2 190.8Q90 192.1 90.7 193.7M92.1 190.5Q91.9 191.7 92.7 192.9';

  const support = 'M61.1 113.3C65.4 112.2 70.6 114.2 72.0 118.5C72.8 126.4 70.3 136 69.4 144.2C68.9 148.1 69.0 151.5 69.3 154.9C70.2 160.8 70 167.1 69.2 173.7C68.3 182.6 67.6 191.5 67.8 199.9C67.6 203.1 67.9 206.1 69.3 209.3C70.2 211.9 70.5 215.4 69.6 217.5C69 219 67.9 219.3 66.9 219.3C66.4 220.2 65.3 220.5 64.5 220C63.4 220.3 62.6 220 62 219.5C60.6 219.4 59.8 218.8 59.6 217.7C59 216.9 59 215.8 59.3 214.5C59.6 211.4 60.4 208.4 61.1 205.5C61.6 203.6 61.9 201.9 61.7 199.3C61.7 189.6 59.7 180.3 58.8 171.6C58.1 166.0 58.8 160.8 60.0 155.6C60.6 152.3 60.8 149.2 60.5 145.3C59.6 137.5 56.8 128.9 57.4 121.1C57.5 117.7 59 114.7 61.1 113.3Z';
  const supportReturn = 'M57.8 117.2C59.4 125.7 61.5 134.1 62.7 142.9C63.5 147.5 62.5 152.9 61.8 157.6C60.5 165.2 60.7 174.1 62 183.8C62.7 190.4 63.6 198.3 62.9 203.5C62.3 207.6 60.9 213 61.3 216.1Q61.2 218.5 62.1 220.2L56.5 221.4L56.7 205.8L54.7 157.4L54.6 118.5Z';
  const supportLight = 'M65 120.1C67.5 121.6 68.0 127.1 67.3 132.7C66.5 139.0 65.9 144.0 66.4 149C64.7 147.5 63.8 145.9 63.5 141.9C62.9 135.0 62.2 125.6 65 120.1ZM66.0 157.2C67.4 158.6 67.8 162.4 67.2 167.5C66.7 175 65.8 184 65.5 190.9C64.1 186.5 62.9 178.5 62.8 172C62.5 165.1 63.8 159.7 66.0 157.2Z';
  const supportDetail = 'M62.7 150.1C64.1 149.1 65.9 149.4 67.1 150.5M62.2 216Q61.8 217.9 62 219.2M64.7 216.3Q64.2 218.1 64.5 219.8M67 216Q66.6 217.5 66.9 219';

  return {
    lifted: skinVolume('lifted-leg', lifted, liftedReturn, liftedLight, liftedDetail, true),
    support: skinVolume('support-leg', support, supportReturn, supportLight, supportDetail),
  };
}
