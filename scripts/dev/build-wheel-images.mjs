// Builds the Wheel of History images with Sharp.
//   node scripts/dev/build-wheel-images.mjs
// Reads the untouched originals in assets/wheel-of-history/originals/ (kept out of git;
// sources and licences in docs/wheel-of-history-credits.md) and writes, per image:
//   public/images/wheel-of-history/<slug>.webp        fullscreen, longest edge 2400 px
//   public/images/wheel-of-history/md/<slug>.webp     fullscreen on phones, 1280 px
//   public/images/wheel-of-history/thumb/<slug>.webp  ring panel, cropped to the ring's shape
//   public/images/wheel-of-history/thumb/<slug>.avif  same, AVIF
// Ring panels: outer 4:3 landscape, middle 3:4 portrait, inner square.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const SRC = "assets/wheel-of-history/originals";
const OUT = "public/images/wheel-of-history";
const SHAPE = { outer: [480, 360], middle: [330, 440], inner: [380, 380] };

// focus: the point (0–1) the ring crop centres on; omitted → Sharp's attention crop.
// inset: fraction trimmed from every edge first (paper margins around paintings).
const IMAGES = [
  // Outer ring — The Land of Mewar
  { slug: "kumbhalgarh-fort", file: "kumbhalgarh-fort.jpg", ring: "outer", focus: [0.64, 0.55] },
  { slug: "kumbhalgarh-aerial", file: "kumbhalgarh-aerial.jpg", ring: "outer" },
  { slug: "kumbhalgarh-chaugan-pol", file: "kumbhalgarh-chaugan-pol.jpg", ring: "outer" },
  { slug: "aravalli-fog", file: "aravalli-fog.jpg", ring: "outer" },
  { slug: "haldighati", file: "haldighati.jpg", ring: "outer" },
  { slug: "haldighati-deepanjali", file: "haldighati-deepanjali.jpg", ring: "outer" },
  { slug: "chittorgarh-vijay-stambha", file: "chittorgarh-vijay-stambha.jpg", ring: "outer" },
  { slug: "chittorgarh-kumbha-palace", file: "chittorgarh-kumbha-palace.jpg", ring: "outer" },
  { slug: "udaipur-city-palace", file: "udaipur-city-palace.jpg", ring: "outer", focus: [0.62, 0.42] },
  { slug: "bhagwa-of-mewar", file: "client-film-bhagwa.jpg", ring: "outer", focus: [0.62, 0.45] },
  // Middle ring — The Royal Legacy
  { slug: "maharana-chetak", file: "maharana-chetak.jpg", ring: "middle", focus: [0.5, 0.42] },
  { slug: "maharana-portrait", file: "maharana-portrait.jpg", ring: "middle", focus: [0.5, 0.45], inset: 0.09 },
  { slug: "maharana-riding-chetak", file: "maharana-riding-chetak.jpg", ring: "middle", focus: [0.5, 0.45], inset: 0.07 },
  { slug: "battle-of-haldighati", file: "battle-of-haldighati.jpg", ring: "middle", focus: [0.6, 0.45], inset: 0.03 },
  { slug: "chetak-samadhi", file: "chetak-samadhi.jpg", ring: "middle" },
  { slug: "mewar-procession", file: "mewar-procession.jpg", ring: "middle", focus: [0.5, 0.5], inset: 0.1 },
  { slug: "mewar-painting", file: "mewar-painting.jpg", ring: "middle", focus: [0.62, 0.5], inset: 0.1 },
  { slug: "rajput-katar", file: "rajput-katar.jpg", ring: "middle", focus: [0.5, 0.5] },
  // Inner ring — The Etihasam Experience (client footage and the etihasam.com headset image)
  { slug: "etihasam-vr", file: "etihasam-vr.png", ring: "inner", focus: [0.5, 0.42] },
  { slug: "imc-fitted", file: "client-imc-fitted.jpg", ring: "inner", focus: [0.47, 0.42] },
  { slug: "palace-raise", file: "client-palace-raise.jpg", ring: "inner", focus: [0.55, 0.36] },
  { slug: "palace-explore", file: "client-palace-explore.jpg", ring: "inner", focus: [0.55, 0.33] },
  { slug: "palace-young", file: "client-palace-young.jpg", ring: "inner", focus: [0.55, 0.42] },
  { slug: "imc-stand", file: "client-imc-fitting-screen.jpg", ring: "inner", focus: [0.75, 0.45] },
];

for (const d of ["", "md", "thumb"]) mkdirSync(path.join(OUT, d), { recursive: true });

async function cropTo(file, [w, h], focus, inset = 0) {
  let input = file;
  if (inset) {
    const m = await sharp(file).metadata();
    const l = Math.round(m.width * inset);
    const t = Math.round(m.height * inset);
    input = await sharp(file, { limitInputPixels: false }).extract({ left: l, top: t, width: m.width - 2 * l, height: m.height - 2 * t }).toBuffer();
  }
  if (!focus) return sharp(input).resize(w, h, { fit: "cover", position: sharp.strategy.attention });
  const meta = await sharp(input).metadata();
  const target = w / h;
  let cw = meta.width;
  let ch = Math.round(cw / target);
  if (ch > meta.height) {
    ch = meta.height;
    cw = Math.round(ch * target);
  }
  const left = Math.round(Math.min(Math.max(focus[0] * meta.width - cw / 2, 0), meta.width - cw));
  const top = Math.round(Math.min(Math.max(focus[1] * meta.height - ch / 2, 0), meta.height - ch));
  return sharp(input).extract({ left, top, width: cw, height: ch }).resize(w, h);
}

const report = [];
for (const im of IMAGES) {
  const input = path.join(SRC, im.file);
  const base = sharp(input, { limitInputPixels: false }).rotate();
  const meta = await base.metadata();
  await base.clone().resize(2400, 2400, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, `${im.slug}.webp`));
  await base.clone().resize(1280, 1280, { fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toFile(path.join(OUT, "md", `${im.slug}.webp`));
  const t = await cropTo(input, SHAPE[im.ring], im.focus, im.inset);
  await t.clone().webp({ quality: 74 }).toFile(path.join(OUT, "thumb", `${im.slug}.webp`));
  await t.clone().avif({ quality: 52 }).toFile(path.join(OUT, "thumb", `${im.slug}.avif`));
  const full = await sharp(path.join(OUT, `${im.slug}.webp`)).metadata();
  report.push(`${im.slug.padEnd(26)} ${meta.width}×${meta.height} → ${full.width}×${full.height}`);
}
console.log(report.join("\n"));
