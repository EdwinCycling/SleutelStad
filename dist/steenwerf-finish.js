export const WALL_FINISHES = Object.freeze({
  hout: Object.freeze({label:'Oorspronkelijk hout', swatch:'#ad784d'}),
  saliegroen: Object.freeze({label:'Saliegroene verf', swatch:'#849a82'}),
  linnen: Object.freeze({label:'Linnenbehang', swatch:'#ded1b5'})
});

export function canFinishWall(partId) {
  return partId === 'kb-wand';
}

export function savedWallFinish(partId, finish) {
  return canFinishWall(partId) && finish !== 'hout' && Object.hasOwn(WALL_FINISHES, finish)
    ? {finish} : {};
}
