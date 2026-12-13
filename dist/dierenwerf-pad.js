import * as T from './vendor/three.module.min.js';
import { paving as cityPaving } from './straatprofiel.js';

export const CITY_PATH_VERSION = 'ronde5-paving-1';

const step = 0.2;
const baseGeometry = new T.BoxGeometry(step, 0.022, step);
const tileGeometry = new T.BoxGeometry(0.18, 0.022, 0.18);
const groutMaterial = new T.MeshStandardMaterial({ color: '#99806a', roughness: 0.95 });
const tileMaterials = cityPaving.map(color =>
  new T.MeshStandardMaterial({ color, roughness: 0.95 })
);

export function createGardenPath(asset) {
  if (asset !== 'pad-recht' && asset !== 'pad-hoek') {
    throw new Error(`Onbekend tuinpad: ${asset}`);
  }

  const group = new T.Group();

  // Eén vak is 1,2 m. De tegels sluiten op aangrenzende vakken aan.
  for (let ix = 0; ix < 6; ix++) {
    const x = -0.5 + ix * step;
    for (let iz = 0; iz < 6; iz++) {
      const z = -0.5 + iz * step;
      const straight = asset === 'pad-recht' && Math.abs(z) < 0.2;
      // De bocht verbindt de westkant met de noordkant; R draait hem.
      const cornerH = asset === 'pad-hoek' && x < 0.2 && Math.abs(z) < 0.2;
      const cornerV = asset === 'pad-hoek' && Math.abs(x) < 0.2 && z < 0.2;
      if (!straight && !cornerH && !cornerV) continue;

      const grout = new T.Mesh(baseGeometry, groutMaterial);
      grout.position.set(x, -0.008, z);
      grout.userData.renderRealGeometry = true;

      const tile = new T.Mesh(tileGeometry, tileMaterials[(ix + 2 * iz + (asset === 'pad-hoek' ? 1 : 0)) % tileMaterials.length]);
      tile.position.set(x, 0.016, z);
      tile.userData.renderRealGeometry = true;

      group.add(grout, tile);
    }
  }
  return group;
}
