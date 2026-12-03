import {NATIVE_PROP_TOP_POLICY} from './classic-compatibility.mjs';
import {resolveClassicLayers} from './classic-layers.mjs';

export function resolveIterationLayers(manifest, selection, options) {
  const top = manifest.items.find(item => item.id === selection.top);
  const prop = manifest.items.find(item => item.id === selection.prop);
  const legs = manifest.items.find(item => item.id === selection.legs);
  const hair = manifest.items.find(item => item.id === selection.hair);
  const headwear = manifest.items.find(item => item.id === selection.headwear);
  const variant = top?.nativePropTopVariants?.[prop?.id];
  const propAdapted = variant && prop.characterId === 'native' && variant.nativePropHash === prop.artworkHash;
  const ownLegSupport = legs?.ownLegSupport && top?.characterId === legs.characterId && legs.poseVariants?.[legs.characterId];
  const headwearVariant = headwear?.nativeHairHeadwearVariants?.[hair?.id];
  const headwearAdapted = headwearVariant && hair.characterId === 'native' && headwearVariant.nativeHairHash === hair.artworkHash &&
    headwearVariant.headwearArtworkHash === headwear.artworkHash;
  if (!propAdapted && !ownLegSupport && !headwearAdapted) return resolveClassicLayers(manifest, selection, options);

  const items = manifest.items.map(item => {
    if (propAdapted && item.id === top.id) return {...top, defaultVariant: {...variant, poseFamily: top.poseFamily,
      variantRole: 'native-display', compatibilityPolicy: NATIVE_PROP_TOP_POLICY}};
    if (ownLegSupport && item.id === legs.id) {
      const own = legs.poseVariants[legs.characterId];
      const layers = own.layers?.length ? own.layers : [{src: own.src, svg: own.svg, artworkHash: own.artworkHash, z: own.z}];
      const support = {...legs.ownLegSupport, interfaceForItemId: legs.id, interfaceForSlot: 'legs', compatibleTopOwner: top.characterId};
      return {...legs, poseVariants: {...legs.poseVariants, [legs.characterId]: {...own, layers: [support, ...layers]}}};
    }
    return item;
  });
  const resolved = resolveClassicLayers({...manifest, items}, selection, options);
  if (!propAdapted && !headwearAdapted) return resolved;
  return resolved.map(layer => {
    if (propAdapted && layer.itemId === top.id) return {...layer, nativePropItemId: prop.id, nativePropArtworkHash: prop.artworkHash};
    if (headwearAdapted && layer.itemId === headwear.id) {
      const {src, svg, design, artworkHash} = headwearVariant;
      return {...layer, src, svg, design, animatedSrc: undefined, artworkHash, variantRole: 'native-hair-fit',
        nativeHairItemId: hair.id, nativeHairArtworkHash: hair.artworkHash};
    }
    return layer;
  });
}
