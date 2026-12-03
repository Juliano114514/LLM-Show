const query = new URLSearchParams(location.search);
export const reviewingR05 = query.get('review') === '1' && query.get('version') === 'R05' && !query.has('archive');
const root = '/workplace/LLM-show-classic/results/R05';

export async function loadR05Update(signal) {
  const response = await fetch(`${root}/version.json`, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('R05 版本清单无法读取');
  const version = await response.json();
  if (version.name !== 'R05' || !Array.isArray(version.characters)) throw new Error('R05 版本清单不完整');
  return new Map(version.characters.filter(row => row.artworkUpdate).map(row => [row.id, row.artworkUpdate]));
}

export function applyR05Update(manifest, updates) {
  const reference = (role, part) => {
    const src = `${root}/${role}/src/${part.file}`;
    return { src, svg: src.replace(/\.png$/, '.svg'), artworkHash: part.sha256 };
  };
  const items = manifest.items.map(item => {
    const role = item.characterId;
    const slot = updates.get(role)?.slots[item.slot];
    if (!slot) return item;
    const asset = reference(role, slot.preview);
    const layers = slot.layers.map(part => ({ ...reference(role, part), z: part.z }));
    const variant = { ...asset, design: asset.svg, layers, poseFamily: item.poseFamily, variantRole: item.variantRole };
    const own = { ...item, ...variant, poseVariants: { ...item.poseVariants, [role]: variant },
      reviewFamilyHash: slot.reviewFamilyHash };
    // Old pose contact interfaces refer to the former silhouette.
    delete own.nativeLegInterfaces;
    delete own.nativeBottomTopContacts;
    if (item.defaultVariant?.variantRole === 'native-display') {
      own.defaultVariant = { ...item.defaultVariant, ...(item.slot === 'face' ? variant : {}) };
    } else {
      own.defaultVariant = variant;
    }
    return own;
  });
  const characters = manifest.remake.characters.map(character => {
    const update = updates.get(character.id);
    if (!update) return character;
    const body = reference(character.id, update.body);
    return { ...character, body: body.src, bodySrc: body.src, bodySvg: body.svg, bodyDesignSvg: body.svg,
      bodyHash: body.artworkHash, completeHash: update.character.sha256, layers: update.layerCount,
      artworkHashes: { ...character.artworkHashes, ...update.artworkHashes },
      reviewFamilyHashes: { ...character.reviewFamilyHashes, ...Object.fromEntries(Object.entries(update.slots).map(([slot, data]) => [slot, data.reviewFamilyHash])) } };
  });
  const nativeCharacters = { ...manifest.nativeReview.characters };
  for (const [id, update] of updates) {
    const body = reference(id, update.body);
    nativeCharacters[id] = { ...nativeCharacters[id], body: body.src, bodySource: body.src,
      bodyArtworkHash: body.artworkHash, expectedBodyHash: body.artworkHash,
      bodySourceKind: 'r05-published', bodyValidatedAgainstManifest: true };
  }
  return { ...manifest, items, remake: { ...manifest.remake, characters },
    nativeReview: { ...manifest.nativeReview, characters: nativeCharacters } };
}
