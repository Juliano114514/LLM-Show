export function referenceAuditMatches(entry,bundle,bodyHash){
  if(!bundle)return true;
  const {referenceAudit:audit}=entry||{};
  if(!bodyHash||entry?.reviewedBodyHash!==bodyHash||entry?.referenceBundleHash!==bundle.hash||audit?.version!==bundle.version)return false;
  return Object.entries(bundle.sources).every(([role,source])=>
    audit.coverage?.[role]==='reviewed'&&audit.sourceSha256?.[role]===source.sha256);
}
