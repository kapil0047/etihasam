/**
 * Shared geometry for the ring installation, in units of the ring's outer
 * diameter (outer edge ≈ 0.5). Used by the HTML/CSS poster ring and the
 * WebGL ring so the two line up exactly when they cross-fade.
 */
export const RING_IMAGES = [
  "palace-hand",
  "imc-wearing",
  "kumbhalgarh",
  "jharokha",
  "palace-walk",
  "imc-reaching",
  "stage-figure",
  "palace-boy",
  "fort-gateway",
  "imc-young-visitor",
  "palace-guide",
  "costume-detail",
  "imc-fitting",
  "palace-girl",
  "resort-courtyard",
  "show-city-palace",
  "imc-screen",
  "kumbhalgarh",
];
/** Folder holding the ring and gallery images, with md/ (1024px) and sm/ (480px) copies. */
export const RING_DIR = "/media/g";

export type RingPanel = {
  band: number;
  angle: number; // centre angle, radians, 0 = top, clockwise
  span: number; // angular width, radians
  r: number; // mid radius
  thickness: number; // radial height
  width: number; // chord width
  image: string;
  cropX: number; // 0..1 horizontal crop focus
  tilt: number; // degrees, cone tilt
  z: number; // relative depth (−1..1)
};

export const BANDS = [
  { r: 0.293, thickness: 0.088, count: 19, tilt: -24, z: -1, offset: 0.1 },
  { r: 0.378, thickness: 0.074, count: 25, tilt: -15, z: -0.35, offset: 0.47 },
  { r: 0.455, thickness: 0.066, count: 31, tilt: -7, z: 0.3, offset: 0.21 },
];

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ringPanels(seed = 7): RingPanel[] {
  const rnd = mulberry32(seed);
  const out: RingPanel[] = [];
  let img = 0;
  BANDS.forEach((b, bi) => {
    const gap = 0.012 / b.r; // constant physical gap
    const weights = Array.from({ length: b.count }, () => 0.6 + rnd() * 0.9);
    const sum = weights.reduce((a, c) => a + c, 0);
    const avail = Math.PI * 2 - gap * b.count;
    let a = b.offset;
    weights.forEach((w) => {
      const span = (w / sum) * avail;
      const angle = a + span / 2;
      out.push({
        band: bi,
        angle,
        span,
        r: b.r,
        thickness: b.thickness * (0.92 + rnd() * 0.16),
        width: 2 * b.r * Math.sin(span / 2),
        image: RING_IMAGES[(img = (img + 5) % RING_IMAGES.length)],
        cropX: rnd(),
        tilt: b.tilt,
        z: b.z,
      });
      a += span + gap;
    });
  });
  return out;
}
