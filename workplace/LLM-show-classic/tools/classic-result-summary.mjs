// Display only independently reviewed, version-matched scores from acceptance.
const minimum=values=>{const scores=values.filter(Number.isFinite);return scores.length?Math.min(...scores):null;};
export function resultFusionScores(acceptance){
  return Object.fromEntries(['head2','body3','upper2'].map(key=>[key,minimum((acceptance.multi?.[key]?.reviews||[]).map(row=>row.minimumContextScore))]));
}
export function resultScoreTable(rows){
  const score=value=>Number.isFinite(value)?String(value):'待评';
  const state={passed:'通过',pending:'待评','revision-required':'返工'};
  return `<style>.rating-table{border-collapse:collapse;margin:1rem 0}.rating-table th,.rating-table td{padding:.6rem .9rem;border:1px solid #cfc4da;text-align:left}</style><p>仅列当前版本的独立评分；融合取五例最低。其余多件组、覆盖范围及形体守门见角色详情，不能由此三组推算通过。</p><table class="rating-table"><thead><tr><th>角色</th><th>立绘 / 90</th><th>素体 / 98</th><th>头部2件 / 98</th><th>衣装3件 / 98</th><th>上衣接口2件 / 98</th><th>总状态</th></tr></thead><tbody>${rows.map(row=>`<tr><td><a href="${row.id}/index.html">${row.id}</a></td><td>${score(row.referenceScore)}</td><td>${score(row.bodyScore)}</td><td>${score(row.fusionScores?.head2)}</td><td>${score(row.fusionScores?.body3)}</td><td>${score(row.fusionScores?.upper2)}</td><td>${state[row.status]||'待评'}</td></tr>`).join('')}</tbody></table>`;
}
