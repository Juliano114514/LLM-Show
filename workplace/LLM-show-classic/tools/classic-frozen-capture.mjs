// A changed head does not invalidate identical body/clothing evidence.
// Scope is explicit: a matching part capture never proves a new complete doll.
export function frozenCaptureScope(e,meta,native){
  if(e.character!==meta.id||e.poolHash!==native.poolHash)return null;
  if(e.mode==='full'){
    const bundle=native.characters?.[meta.id]?.referenceBundle;
    return e.reviewedCompleteHash===meta.completeHash&&e.bodyHash===meta.bodyHash&&(!bundle||e.referenceBundle?.hash===bundle.hash)?'complete-identical':null;
  }
  if(e.mode==='body')return e.bodyHash===meta.bodyHash&&e.bodyCopyHash===meta.bodyHash&&e.bodyCorpus?.bodyCorpusHash===(native.bodyCorpus?.hash||native.bodyCorpusHash)?'body-identical':null;
  const slots=e.selectedAiSlots||[];
  if(e.mode==='component'&&slots.length&&Object.keys(e.reviewedPartHashes||{}).length===slots.length&&slots.every(slot=>meta.reviewFamilyHashes?.[slot]&&e.reviewedPartHashes[slot]===meta.reviewFamilyHashes[slot]))return 'selected-parts-identical';
  return null;
}
