export const FIXED_COMPARE_CAMERA = Object.freeze({ distance: 14.5, yaw: 0.45, pitch: 0.12 });

export function localComparisonEnabled(location = globalThis.location) {
  if (!location) return false;
  const localHost = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(location.hostname);
  return localHost && new URLSearchParams(location.search).get('vergelijk') === '1';
}

/** Return a renderer choice without allowing WebGL setup failures to break the Canvas proof. */
export function chooseStreetRenderer(mode, { createCanvas, createWebGL, verifyWebGL = () => true }) {
  if (mode !== 'webgl2') return { ...createCanvas(), mode: 'canvas', fallback: false };
  let candidate;
  try {
    candidate = createWebGL();
    if (!candidate?.renderer || !candidate?.canvas || !verifyWebGL(candidate.renderer)) {
      throw new Error('WebGL2 depth test unavailable');
    }
    return { ...candidate, mode: 'webgl2', fallback: false };
  } catch {
    candidate?.renderer?.dispose?.();
    return {
      ...createCanvas(),
      mode: 'canvas',
      fallback: true,
      reason: 'WebGL2 of dieptetest niet beschikbaar; Canvas blijft actief.'
    };
  }
}
