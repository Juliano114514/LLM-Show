// Parameter/token integrity, not a geometry, XML, or artistic-quality test.
// SVG path grammar: https://www.w3.org/TR/SVG2/paths.html#PathDataBNF
const arity={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7};
const whitespace=character=>character===' '||character==='\t'||character==='\r'||character==='\n';
export function assertPathCommands(data,label='SVG path'){
 if(!data.trim()||data.trim()==='none')return 0;
 const number=/[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?/y;
 let at=0,command=null,first=true,segments=0;
 const fail=reason=>{throw new Error(`${label}: ${reason} at character ${at}; ${JSON.stringify(data.slice(Math.max(0,at-32),at+32))}`);};
 const skip=()=>{while(at<data.length&&whitespace(data[at]))at++;};
 function parameter(allowComma,flag){
  skip();
  if(data[at]===','){if(!allowComma)fail('unexpected comma');at++;skip();}
  if(flag){if(data[at]!=='0'&&data[at]!=='1')fail('arc flag must be 0 or 1');at++;return;}
  number.lastIndex=at;const match=number.exec(data);
  if(!match)fail(`missing numeric parameter for ${command}`);
  if(!Number.isFinite(Number(match[0])))fail('non-finite parameter');at=number.lastIndex;
 }
 while(true){
  skip();if(at>=data.length)break;
  const explicit=/[A-Za-z]/.test(data[at]);
  if(explicit){
   command=data[at++];const upper=command.toUpperCase();
   if(first&&upper!=='M')fail('path must start with moveto');
   if(upper==='Z'){segments++;command=null;continue;}
   if(!arity[upper])fail(`unsupported command ${command}`);
  }else if(!command)fail('expected path command');
  const upper=command.toUpperCase();
  for(let index=0;index<arity[upper];index++)parameter(!explicit||index>0,upper==='A'&&(index===3||index===4));
  first=false;segments++;
  if(upper==='M')command=command==='M'?'L':'l';
 }
 return segments;
}
export function assertSvgPathCommands(svg,label='SVG'){
 let paths=0,segments=0;
 for(const tag of svg.replace(/<!--[\s\S]*?-->/g,'').matchAll(/<path\b[^>]*>/g)){
  const attribute=tag[0].match(/\sd\s*=\s*(["'])([\s\S]*?)\1/);if(!attribute)continue;
  const id=tag[0].match(/\sid\s*=\s*(["'])(.*?)\1/)?.[2];
  paths++;segments+=assertPathCommands(attribute[2],`${label} / ${id||'path '+paths}`);
 }
 return {paths,segments};
}
