/**
 * Turns the studio product shots into transparent PNGs for the hero carousel.
 *
 * A plain "make every near-white pixel transparent" pass would eat the white
 * parts of the subject too — collar stripes, a white polo, the highlight on a
 * steel bottle. So this flood-fills inward from the border instead: only
 * background that is actually *connected to the edge* is removed, and white
 * enclosed by the subject survives.
 *
 * The fill runs with a generous tolerance so it also swallows the
 * anti-aliased ramp at the subject's outline; without that the cutout keeps a
 * pale fringe that glows against the dark hero. The alpha mask is then blurred
 * a touch to put a clean edge back.
 *
 * Run: node scripts/cutout.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = "public/products";
const OUT = "public/categories";

/* The collection banners from the "Eight departments" section. Each is a
   cream plate carrying the BossBrand logo, a large headline and a row of
   products along the bottom. `crop` keeps the bottom fraction of the frame:
   the products, without the baked-in type, which would otherwise float as
   loose black letters once the plate is keyed away. */
const SLUGS = [
  "corporate-t-shirts",
  "hoodies-sweatshirts-jackets",
  "corporate-uniforms",
  "caps-accessories",
  "corporate-gifting",
  "employee-welcome-kits",
  "event-team-merchandise",
  "promotional-merchandise",
];

/* Per-banner overrides. The headline sits at a different height on each
   plate, and light-grey garments (a heather sweatshirt, a white tee) key like
   the cream ground unless the leash is shortened. */
const OVERRIDES = {
  // "JACKETS" descends further than any other headline; at 0.52 its C, K and
  // S survived the crop and floated as loose black letters.
  "hoodies-sweatshirts-jackets": { crop: 0.44, local: 17, global: 78 },
  // Heather-grey and white tees sit close to the cream plate.
  // A white raglan sleeve reads almost exactly as the cream plate; at
  // local 19 the region tore holes through it.
  /* This plate carries a WHITE polo third from left. White on cream is not
     separable by any colour rule — five tolerance settings, and a
     blue-weighted metric to exploit the plate's yellow cast, all left it as a
     torn silhouette. `xkeep` drops that slice and joins the remaining four
     shirts instead. */
  "corporate-t-shirts": {
    local: 19,
    global: 82,
    xkeep: [
      [0, 0.355],
      [0.663, 1],
    ],
  },
  "event-team-merchandise": { local: 19, global: 82 },
};

const MAP = SLUGS.map((slug) => [
  slug,
  `collection-${slug}.webp`,
  { crop: 0.5, ...(OVERRIDES[slug] ?? {}) },
]);

/* Defaults suit a graduated studio sweep behind a mid-tone subject. Tightening
   them globally is not the answer: at LOCAL 13 the region stops partway up the
   gradient and leaves blocky patches of backdrop behind. Images that need
   something else declare it per entry below. */
const LOCAL = 26;   // step-to-step tolerance while growing the region
const GLOBAL = 105; // how far the region may drift from the seed colour

/** Is this file already a cutout? Then its RGB under alpha=0 is meaningless. */
function alreadyTransparent(data, width, height) {
  let clear = 0, n = 0;
  const check = (x, y) => {
    n++;
    if (data[(y * width + x) * 4 + 3] < 16) clear++;
  };
  for (let x = 0; x < width; x += 4) {
    check(x, 0);
    check(x, height - 1);
  }
  for (let y = 0; y < height; y += 4) {
    check(0, y);
    check(width - 1, y);
  }
  return clear / n > 0.9;
}

function keyOut(data, width, height, local = LOCAL, global = GLOBAL, wb = 1) {
  /* `wb` over-weights the blue channel. The cream plate is warm — blue sits
     ~20 levels below red — while a white garment is neutral. In plain RGB
     those are ~19 apart and inseparable; weighting blue pushes them apart
     without disturbing the dark garments, whose blue is far from cream
     either way. */
  const dist = (i, j) => {
    const dr = data[i] - data[j], dg = data[i + 1] - data[j + 1], db = (data[i + 2] - data[j + 2]) * wb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };
  const seed = 0; // top-left, checked to be background by the caller
  const distToSeed = (i) => {
    const dr = data[i] - data[seed], dg = data[i + 1] - data[seed + 1], db = (data[i + 2] - data[seed + 2]) * wb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  /* Region-grow rather than threshold against one sampled colour: several
     shots use a graduated studio sweep that drifts ~50 levels top to bottom,
     which a single global threshold either under- or over-cuts. Each step
     only has to match its neighbour, with a global guard so growth can't
     creep across the subject's edge one small step at a time. */
  const seen = new Uint8Array(width * height);
  const stack = [];
  for (let x = 0; x < width; x++) stack.push(x, x + (height - 1) * width);
  for (let y = 0; y < height; y++) stack.push(y * width, width - 1 + y * width);

  while (stack.length) {
    const p = stack.pop();
    if (p < 0 || p >= width * height || seen[p]) continue;
    const i = p * 4;
    if (distToSeed(i) > global) continue;
    seen[p] = 1;
    const x = p % width, y = (p / width) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const q = ny * width + nx;
      if (seen[q]) continue;
      if (dist(i, q * 4) <= local) stack.push(q);
    }
  }

  let removed = 0;
  for (let p = 0; p < width * height; p++) {
    if (seen[p]) {
      data[p * 4 + 3] = 0;
      removed++;
    }
  }
  return { removed, total: width * height };
}

/**
 * Drop opaque islands far smaller than the main subject.
 *
 * Keying leaves specks — a torn corner of a cap brim, a scrap of studio floor
 * — which read as floating dirt once the image sits on the dark hero. Label
 * the opaque components, then keep only those at least `minShare` of the
 * largest, so a genuinely two-part subject survives but litter doesn't.
 */
function dropSpecks(data, width, height, minShare = 0.08) {
  const label = new Int32Array(width * height).fill(-1);
  const sizes = [];
  for (let start = 0; start < width * height; start++) {
    if (label[start] !== -1 || data[start * 4 + 3] < 8) continue;
    const id = sizes.length;
    let n = 0;
    const stack = [start];
    label[start] = id;
    while (stack.length) {
      const p = stack.pop();
      n++;
      const x = p % width, y = (p / width) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const q = ny * width + nx;
        if (label[q] !== -1 || data[q * 4 + 3] < 8) continue;
        label[q] = id;
        stack.push(q);
      }
    }
    sizes.push(n);
  }
  if (!sizes.length) return 0;
  const biggest = Math.max(...sizes);
  let cleared = 0;
  for (let p = 0; p < width * height; p++) {
    const id = label[p];
    if (id >= 0 && sizes[id] < biggest * minShare) {
      data[p * 4 + 3] = 0;
      cleared++;
    }
  }
  return cleared;
}

await mkdir(OUT, { recursive: true });

for (const [slug, file, opts = {}] of MAP) {
  const src = path.join(SRC, file);
  const base = sharp(src);
  const dims = await base.metadata();

  const top = opts.crop ? Math.round(dims.height * (1 - opts.crop)) : 0;
  const height = opts.crop ? Math.round(dims.height * opts.crop) : dims.height;

  let source = src;
  if (opts.xkeep) {
    // Extract each kept slice, then butt them together on a plate the colour
    // of the banner's own ground so the seam keys away with everything else.
    const slices = [];
    for (const [a, b] of opts.xkeep) {
      const left = Math.round(dims.width * a);
      const w = Math.round(dims.width * b) - left;
      slices.push({
        buf: await sharp(src).extract({ left, top, width: w, height }).toBuffer(),
        w,
      });
    }
    const totalW = slices.reduce((n, s) => n + s.w, 0);
    const corner = await sharp(src).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    let x = 0;
    source = await sharp({
      create: { width: totalW, height, channels: 4,
        background: { r: corner[0], g: corner[1], b: corner[2], alpha: 1 } },
    })
      .composite(slices.map((s) => { const at = x; x += s.w; return { input: s.buf, left: at, top: 0 }; }))
      .png()
      .toBuffer();
  }

  const pipeline = opts.xkeep
    ? sharp(source)
    : opts.crop
      ? sharp(src).extract({ left: 0, top, width: dims.width, height })
      : sharp(src);

  const { data, info } = await pipeline
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pre = alreadyTransparent(data, info.width, info.height);
  const { removed, total } = pre
    ? { removed: 0, total: info.width * info.height }
    : keyOut(data, info.width, info.height, opts.local, opts.global, opts.wb);
  const specks = dropSpecks(data, info.width, info.height);

  /* keyOut writes alpha straight into `data`, so the buffer is already RGBA.
     An earlier version split the alpha out, blurred it and re-joined it — that
     produced a mask misaligned with the colour, leaving the subject sitting in
     a quadrant of stale background. Encode the buffer as-is instead. */
  const out = path.join(OUT, `${slug}.png`);
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ width: 1000, height: 1000, fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(out);

  const meta = await sharp(out).metadata();
  console.log(
    `${slug.padEnd(28)} ${file.padEnd(34)} ` +
      (pre ? "already cut out       " : `keyed, removed ${((removed / total) * 100).toFixed(1)}%`.padEnd(22)) +
      ` specks ${String(specks).padStart(7)}` +
      ` -> ${meta.width}x${meta.height}  ${(meta.size / 1024).toFixed(0)}KB`,
  );
}
