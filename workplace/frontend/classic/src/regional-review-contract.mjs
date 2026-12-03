export const ruleVersion = '2026-12-02-classic-regional-v1';
export const samplingSchema = 'classic-regional-sampling-v1';
export const evidenceSchema = 'classic-regional-evidence-v1';
export const reviewSchema = 'classic-regional-review-v1';
export const thresholds = {integration: 98, fidelity: 95, humanStructure: 95};

export const integrationCriteria = [
  ['overall', '五套原生与本轮全套', 10],
  ['hair', '发型单件', 10], ['top', '上装单件', 10], ['bottom', '下装单件', 10],
  ['head', '头', 8], ['shoulder', '肩', 7], ['neck', '颈', 6],
  ['elbow', '肘', 7], ['wrist', '手腕', 8], ['ankle', '脚踝', 6],
  ['upper', '上半身', 9], ['lower', '下半身', 9],
];

export const fidelityCriteria = [
  ['portrait', '标准立绘', 20], ['turnaround', 'A-Pose 三视图', 10],
  ['bodyReference', '标准人体参考', 5], ['studyHair', '发型分解', 15],
  ['studyGarment', '服装单件与节点', 17], ['studyLayers', '逐层叠穿', 18],
  ['studyAccessories', '配饰细节', 15],
];

export const structureCriteria = [
  ['proportion', '轮廓、比例与几何体面', 20], ['joints', '关节层次与转折', 20],
  ['support', '承重、重心与肢体接触', 20], ['fabric', '衣物层叠、受力与褶向', 25],
  ['light', '轮廓收笔、明暗与材质转面', 15],
];

export const studyGroups = {
  '01': 'studyHair', '02': 'studyGarment', '03': 'studyLayers', '04': 'studyAccessories',
};

export function weightedTotal(criteria, score) {
  const total = criteria.reduce((sum, [id, , weight]) => sum + score(id) * weight, 0);
  return Math.floor(total + 1e-8) / 100;
}
