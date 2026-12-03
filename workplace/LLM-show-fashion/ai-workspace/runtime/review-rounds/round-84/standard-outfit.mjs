// The original visibility parcels apply only to the authored standard set.
export function withStandardOutfit(layers, selection, character) {
  if (selection.__pose !== 'standard' || !character.standardOutfit) return layers;
  const dressed = ['body', 'top', 'bottom', 'shoes'].every(slot => selection[slot] === 'ai');
  return layers.map(layer => {
    if (layer.key === 'body' && dressed && character.standardOutfit.body) {
      return {...layer, src: character.standardOutfit.body, assembly: 'authored standard outfit skin visibility'};
    }
    if (layer.key === 'hands' && selection.top === 'ai' && layer.ai && character.standardOutfit.hands) {
      return {...layer, src: character.standardOutfit.hands, assembly: 'authored standard sleeve visibility'};
    }
    return layer;
  });
}
