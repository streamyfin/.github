// Shared drawing kit for the Streamyfin identity: the mark, the name, the halo and
// the lockups. Every other script draws from here.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import { Resvg } from "@resvg/resvg-js";
import * as fontkit from "fontkit";

export const ROOT = resolve(import.meta.dir, "..");
const mark = JSON.parse(readFileSync(resolve(import.meta.dir, "mark-paths.json"), "utf8"));

export const C = {
  primary: "#9334E9", primaryDark: "#7E22CE", accent: "#C084FC",
  surface: "#171717", raised: "#262626", black: "#000000", white: "#FFFFFF",
  fg: "#ECEDEE", muted: "#9CA3AF", mutedOnLight: "#525252",
} as const;
export const FLAT = { ring: "#CF59E5", wave: "#7C20F0", inner: "#6A17F6" } as const;

export const TAGLINE = "Your Jellyfin library, beautifully at home on every screen";
export const TAG_L1 = "Your Jellyfin library,";
export const TAG_L2 = "beautifully at home on every screen";
export const SHORT = "Your Jellyfin, on every screen";

/** Native artboard of the mark. */
export const MARK_W = 384;
export const MARK_H = 415;
const RATIO = MARK_W / MARK_H;
/** Capitals against the height of the mark, and the space between mark and name. */
const CAP = 0.47;
const GAP = 0.28;
const STACK_CAP = CAP * 0.62;
const STACK_GAP = 0.3;
/** A play triangle looks centred when it sits a little to the right. */
const OPTICAL = 0.035;

export type Tone = "dark" | "light";
export type Variant = "color" | "flat" | "mono";
export const inkOn = (tone: Tone) => (tone === "dark" ? C.fg : C.surface);
export const monoOn = (tone: Tone) => (tone === "dark" ? C.white : C.surface);

const n = (v: number) => String(Math.round(v * 100) / 100);
const round = (d: string) => d.replace(/-?\d*\.\d+(?:e-?\d+)?/g, (v) => n(Number(v)));

// ---- Mark ----
const ringSplit = mark.ring.indexOf("M", 1);
const ringOuter = mark.ring.slice(0, ringSplit).trim();
const ringHole = mark.ring.slice(ringSplit).trim();
const waveTop = mark.wave.split(" L ")[0];
const CUT = 20;

/** One-colour mark as a single plain path, no mask, so any tool can recolour or cut it. */
async function monoPath(): Promise<string> {
  const require = (await import("node:module")).createRequire(import.meta.url);
  const PathKit = await require("pathkit-wasm/bin/pathkit.js")({
    wasmBinary: readFileSync(resolve(import.meta.dir, "node_modules/pathkit-wasm/bin/pathkit.wasm")),
  });
  const p = (d: string) => PathKit.FromSVGString(d);
  const line = (d: string) =>
    p(d).stroke({ width: CUT, join: PathKit.StrokeJoin.ROUND, cap: PathKit.StrokeCap.ROUND });
  const ring = p(ringOuter).op(p(`${ringHole} Z`), PathKit.PathOp.DIFFERENCE);
  const shape = p(ringOuter)
    .op(line(mark.tongue), PathKit.PathOp.DIFFERENCE)
    .op(ring, PathKit.PathOp.UNION)
    .op(line(`${ringHole} Z`), PathKit.PathOp.DIFFERENCE)
    .op(p(mark.wave), PathKit.PathOp.UNION)
    .op(line(waveTop), PathKit.PathOp.DIFFERENCE);
  return round(shape.toSVGString());
}
const MONO = await monoPath();

export const MARK_DEFS = `<linearGradient id="sf-inner" gradientUnits="userSpaceOnUse" x1="0" y1="79.26" x2="0" y2="335.49"><stop stop-color="#5D11FA"/><stop offset="1" stop-color="#8F28EC"/></linearGradient>
<linearGradient id="sf-tongue" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="384" y2="0"><stop stop-color="#E166DE"/><stop offset="1" stop-color="#CC58E9"/></linearGradient>
<linearGradient id="sf-ring" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="384" y2="0"><stop stop-color="#BC4AF1"/><stop offset="1" stop-color="#E369DB"/></linearGradient>
<linearGradient id="sf-wave" gradientUnits="userSpaceOnUse" x1="0" y1="167.09" x2="0" y2="415"><stop stop-color="#9529EB"/><stop offset="1" stop-color="#6216F7"/></linearGradient>`;

export function markArt(variant: Variant, tone: Tone = "dark"): string {
  if (variant === "mono") return `<path fill="${monoOn(tone)}" fill-rule="evenodd" d="${MONO}"/>`;
  const f = variant === "color"
    ? { inner: "url(#sf-inner)", tongue: "url(#sf-tongue)", ring: "url(#sf-ring)", wave: "url(#sf-wave)" }
    : { inner: FLAT.inner, tongue: FLAT.ring, ring: FLAT.ring, wave: FLAT.wave };
  return `<path fill="${f.inner}" d="${mark.inner}"/>\n<path fill="${f.tongue}" d="${mark.tongue}"/>\n<path fill="${f.ring}" fill-rule="evenodd" d="${mark.ring}"/>\n<path fill="${f.wave}" d="${mark.wave}"/>`;
}
export const markAt = (x: number, y: number, h: number, variant: Variant = "color", tone: Tone = "dark", extra = "") =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${(h / MARK_H).toFixed(5)})">${markArt(variant, tone)}${extra}</g>`;

// ---- Text, always outlined ----
const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export type Weight = "Regular" | "Medium" | "SemiBold" | "Bold";
const fonts = new Map<Weight, any>();
const font = (w: Weight) => {
  if (!fonts.has(w)) fonts.set(w, fontkit.openSync(resolve(ROOT, `fonts/figtree/Figtree-${w}.ttf`)));
  return fonts.get(w);
};
/** Outline of a line at 1000 units per em, baseline at 0, ink starting at x = 0. */
function outline(text: string, weight: Weight, tracking: number) {
  const f = font(weight);
  const k = 1000 / f.unitsPerEm;
  // Ligatures off when letters are spaced by hand, an fi ligature would not follow.
  const run = f.layout(text, { liga: tracking === 0, clig: false, kern: true });
  let x = 0;
  let d = "";
  let left = Infinity, right = 0, desc = 0;
  run.glyphs.forEach((g: any, i: number) => {
    const pos = run.positions[i];
    d += g.path.scale(k, -k).translate((x + pos.xOffset) * k, -pos.yOffset * k).toSVG();
    if (g.path.commands.length) {
      left = Math.min(left, (x + pos.xOffset + g.bbox.minX) * k);
      right = Math.max(right, (x + pos.xOffset + g.bbox.maxX) * k);
      desc = Math.max(desc, -g.bbox.minY * k);
    }
    x += pos.xAdvance + tracking * f.unitsPerEm;
  });
  return { d: round(d), left, width: right - left, cap: f.capHeight * k, desc };
}
const NAME = outline("Streamyfin", "Bold", -0.015);

export function text(x: number, y: number, s: string, o: { size: number; weight?: Weight; fill?: string; anchor?: "start" | "middle" | "end" }) {
  const t = outline(s, o.weight ?? "Regular", 0);
  const k = o.size / 1000;
  const shift = o.anchor === "middle" ? t.width / 2 : o.anchor === "end" ? t.width : 0;
  return `<path aria-label="${escapeXml(s)}" fill="${o.fill ?? C.muted}" transform="translate(${n(x - (t.left + shift) * k)} ${n(y)}) scale(${k.toFixed(5)})" d="${t.d}"/>`;
}
export const textWidth = (s: string, size: number, weight: Weight = "Regular") => (outline(s, weight, 0).width * size) / 1000;

// ---- Lockups ----
const nameAt = (x: number, base: number, cap: number, fill: string) => {
  const s = cap / NAME.cap;
  return `<path fill="${fill}" transform="translate(${n(x - NAME.left * s)} ${n(base)}) scale(${s.toFixed(5)})" d="${NAME.d}"/>`;
};
export type LockOpts = { variant?: Variant; tone?: Tone; extra?: string };
const nameFill = (o: LockOpts) => (o.variant === "mono" ? monoOn(o.tone ?? "dark") : inkOn(o.tone ?? "dark"));
export const horizontalWidth = (H: number) => H * RATIO + GAP * H + (NAME.width * CAP * H) / NAME.cap;
/** The name of the horizontal lockup, without its mark. */
export function horizontalName(x: number, y: number, H: number, o: LockOpts = {}) {
  const cap = CAP * H;
  return nameAt(x + H * RATIO + GAP * H, y + (H + cap) / 2, cap, nameFill(o));
}
export const horizontal = (x: number, y: number, H: number, o: LockOpts = {}) =>
  markAt(x, y, H, o.variant, o.tone, o.extra) + "\n" + horizontalName(x, y, H, o);
export function verticalSize(H: number) {
  const s = (STACK_CAP * H) / NAME.cap;
  return { w: NAME.width * s, h: H * (1 + STACK_GAP + STACK_CAP) + NAME.desc * s };
}
export function vertical(cx: number, y: number, H: number, o: LockOpts = {}) {
  const cap = STACK_CAP * H;
  const w = (NAME.width * cap) / NAME.cap;
  return markAt(cx - (H * RATIO) / 2 + OPTICAL * H, y, H, o.variant, o.tone, o.extra) + "\n" + nameAt(cx - w / 2, y + H * (1 + STACK_GAP) + cap, cap, nameFill(o));
}
/** Mark alone, optically centred. */
export const centredMark = (cx: number, cy: number, H: number, variant: Variant = "color", tone: Tone = "dark", extra = "") =>
  markAt(cx - (H * RATIO) / 2 + OPTICAL * 1.8 * H, cy - H / 2, H, variant, tone, extra);

// ---- Halo background. cx, cy: centre of the mark ----
const HALO = {
  dark: { color: C.primary, peak: 0.44 },
  light: { color: C.accent, peak: 0.34 },
} as const;
/** Bell-shaped fall-off: a gradient with few stops shows a ring where the slope changes. */
const FALLOFF = [[0, 1], [0.12, 0.9], [0.24, 0.68], [0.36, 0.45], [0.48, 0.27], [0.6, 0.14], [0.72, 0.065], [0.86, 0.018], [1, 0]];
export const HALO_DEFS = (["dark", "light"] as const).map((t) =>
  `<radialGradient id="sf-halo-${t}">${FALLOFF.map(([o, a]) => `<stop offset="${o}" stop-color="${HALO[t].color}" stop-opacity="${(a * HALO[t].peak).toFixed(3)}"/>`).join("")}</radialGradient>`).join("\n");
export const halo = (cx: number, cy: number, r: number, tone: Tone = "dark") =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="url(#sf-halo-${tone})"/>`;
export const ground = (w: number, h: number, tone: Tone = "dark") =>
  `<rect width="${w}" height="${h}" fill="${tone === "dark" ? C.surface : C.white}"/>`;

// ---- Files ----
export function doc(w: number, h: number, body: string, o: { defs?: string; title?: string } = {}) {
  const defs = [body.includes("url(#sf-inner)") ? MARK_DEFS : "", body.includes("url(#sf-halo") ? HALO_DEFS : "", o.defs ?? ""].filter(Boolean).join("\n");
  const title = escapeXml(o.title ?? "Streamyfin");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${n(w)} ${n(h)}" role="img" aria-label="${title}">\n<title>${title}</title>\n${defs ? `<defs>\n${defs}\n</defs>\n` : ""}${body}\n</svg>\n`;
}
export function save(path: string, data: string | Uint8Array) {
  const out = resolve(ROOT, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, data);
}

const raster = (svg: string, width?: number) =>
  new Resvg(svg, { fitTo: width ? { mode: "width", value: width } : { mode: "original" }, font: { loadSystemFonts: false } }).render();

const HALO_TAG = /<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)" fill="url\(#sf-halo-(dark|light)\)"\/>/g;
const GROUND_TAG = /<rect width="[\d.]+" height="[\d.]+" fill="(#171717|#FFFFFF)"\/>/;

/**
 * Rounding offsets, in fifths of a level, on a 5 x 5 px tile where each row is the row
 * above moved two pixels right. Even enough to stay unseen, regular enough to compress.
 */
const DITHER = 5;
const dither = (x: number, y: number) => ((2 * x + y) % DITHER) / DITHER - (DITHER - 1) / (2 * DITHER);

/** Random noise, one level at most either way, the same on every run. */
function noise() {
  let seed = 1;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  return () => rand() + rand() - 1;
}

// ---- Gradients of the mark ----
const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
/** One plain color per gradient: no blend of two of them gives a third. */
const KEYS = { inner: "#0000FF", tongue: "#00FF00", ring: "#FF0000", wave: "#FFFF00" };
const GRADIENTS = Object.entries(KEYS).map(([id, key]) => {
  const m = MARK_DEFS.match(new RegExp(`id="sf-${id}".*? x1="(.+?)" y1="(.+?)" x2="(.+?)" y2="(.+?)"><stop stop-color="(.+?)"/><stop offset="1" stop-color="(.+?)"`))!;
  const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
  return { id, key, code: Number.parseInt(key.slice(1), 16), x1, y1, dx: x2 - x1, dy: y2 - y1, from: channels(m[5]), to: channels(m[6]) };
});

/** [a, b, c, d, e, f] as in SVG: x' = ax + cy + e, y' = bx + dy + f. */
type Matrix = [number, number, number, number, number, number];
const times = ([a, b, c, d, e, f]: Matrix, [g, h, i, j, k, l]: Matrix): Matrix =>
  [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
function matrixOf(transform: string): Matrix {
  let out: Matrix = [1, 0, 0, 1, 0, 0];
  for (const [, name, args] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [p, q] = args.trim().split(/[\s,]+/).map(Number);
    const r = (p * Math.PI) / 180;
    if (name === "translate") out = times(out, [1, 0, 0, 1, p, q ?? 0]);
    else if (name === "scale") out = times(out, [p, 0, 0, q ?? p, 0, 0]);
    else if (name === "rotate" && q === undefined) out = times(out, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
    else throw new Error(`transform not handled: ${name}(${args})`);
  }
  return out;
}

/** The four paths of a color mark, whole. A caption is escaped, so it cannot look like them. */
const COLOR_MARK = Object.keys(KEYS).map((id) => `<path fill="url\\(#sf-${id}\\)"[^>]*>`).join("\\s*");
/** Each color mark of a drawing: the span of its paths in the text, and its matrix. */
function colorMarks(svg: string) {
  const stack: Matrix[] = [[1, 0, 0, 1, 0, 0]];
  const marks: { start: number; end: number; matrix: Matrix }[] = [];
  for (const m of svg.matchAll(new RegExp(`<g\\b([^>]*)>|</g>|${COLOR_MARK}`, "g"))) {
    if (m[0] === "</g>") stack.pop();
    else if (m[0].startsWith("<g")) stack.push(times(stack.at(-1)!, matrixOf(m[1].match(/ transform="([^"]*)"/)?.[1] ?? "")));
    else marks.push({ start: m.index, end: m.index + m[0].length, matrix: stack.at(-1)! });
  }
  return marks;
}

/**
 * Pixels of a drawing, premultiplied RGBA. resvg rounds a gradient to 8 bits, which leaves
 * wide bands on the mark, so its gradients are computed again in floating point and
 * rounded with `offset`. Only the pixels that one gradient covers whole change: the edges
 * and the transparency stay as resvg draws them.
 */
function paint(svg: string, width: number | undefined, offset: (x: number, y: number) => number) {
  const image = raster(svg, width);
  const { width: w, height: h } = image;
  const px = Buffer.from(image.pixels);
  const k = w / Number(svg.match(/viewBox="0 0 ([\d.]+)/)![1]);
  for (const { start, end, matrix: [a, b, c, d, e, f] } of colorMarks(svg)) {
    let flat = svg.slice(start, end);
    for (const g of GRADIENTS) flat = flat.replace(`url(#sf-${g.id})`, g.key);
    const owner = raster(svg.slice(0, start) + flat + svg.slice(end), width).pixels;
    const det = a * d - b * c;
    for (let y = 0, i = 0; y < h; y++) {
      for (let x = 0; x < w; x++, i += 4) {
        if (owner[i + 3] !== 255) continue;
        const code = (owner[i] << 16) | (owner[i + 1] << 8) | owner[i + 2];
        const g = GRADIENTS.find((one) => one.code === code);
        if (!g) continue;
        const X = (x + 0.5) / k - e, Y = (y + 0.5) / k - f;
        const u = (d * X - c * Y) / det - g.x1, v = (a * Y - b * X) / det - g.y1;
        const t = Math.max(0, Math.min(1, (u * g.dx + v * g.dy) / (g.dx * g.dx + g.dy * g.dy)));
        const o = offset(x, y);
        for (let n = 0; n < 3; n++) px[i + n] = Math.max(0, Math.min(255, Math.round(g.from[n] + (g.to[n] - g.from[n]) * t + o)));
      }
    }
  }
  return { w, h, k, px };
}

/**
 * SVG to PNG. An 8-bit gradient shows bands, on the mark and above all on a dark halo, so
 * both are computed in floating point and rounded with an ordered dither.
 *
 * `grain` rounds with random noise instead, the same on every run. The file is three times
 * heavier. Use it for an image that pages show smaller than it is: scaling down averages
 * the dither away and the bands come back, while a part of the noise stays.
 */
export function png(svg: string, width?: number, o: { grain?: boolean } = {}): Uint8Array {
  const halos = [...svg.matchAll(HALO_TAG)];
  const offset = o.grain ? noise() : dither;
  if (halos.length !== 1 || !GROUND_TAG.test(svg)) {
    if (!colorMarks(svg).length) return raster(svg, width).asPng();
    const { w, h, px } = paint(svg, width, offset);
    // PNG wants straight alpha: same rounding as resvg.
    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3];
      if (a && a < 255) for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, Math.floor(px[i + c] / (a / 255) + 0.5));
    }
    return encode(w, h, px, 4);
  }
  const [, cx, cy, r] = halos[0].map(Number);
  const tone = halos[0][4] as Tone;
  const base = tone === "dark" ? 0x17 : 0xff;
  const tint = channels(HALO[tone].color);
  const { w, h, k, px } = paint(svg.replace(halos[0][0], "").replace(GROUND_TAG, ""), width, offset);
  const rgb = new Uint8Array(w * h * 3);
  const back = o.grain ? noise() : dither;
  const strength = (d: number) => {
    const j = FALLOFF.findIndex(([o]) => o >= d);
    if (j < 1) return j === 0 ? HALO[tone].peak : 0;
    const [o0, a0] = FALLOFF[j - 1], [o1, a1] = FALLOFF[j];
    return HALO[tone].peak * (a0 + ((a1 - a0) * (d - o0)) / (o1 - o0));
  };
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      const a = strength(Math.hypot((x + 0.5) / k - cx, (y + 0.5) / k - cy) / r);
      const shift = o.grain && a <= 0 ? 0 : back(x, y);
      const keep = 1 - px[i * 4 + 3] / 255;
      for (let c = 0; c < 3; c++) {
        const ground = base + (tint[c] - base) * a + shift;
        rgb[i * 3 + c] = Math.max(0, Math.min(255, Math.round(px[i * 4 + c] + ground * keep)));
      }
    }
  }
  return encode(w, h, rgb, 3);
}

/**
 * Plain 8-bit PNG, RGB or RGBA. One filter for the whole image, none or left neighbour, whichever
 * is smaller: changing filter from row to row would break the repeats of the dither.
 */
function encode(w: number, h: number, px: Uint8Array, bytes: 3 | 4): Uint8Array {
  const stride = w * bytes;
  const pack = (filter: 0 | 1) => {
    const raw = Buffer.alloc((stride + 1) * h);
    for (let y = 0; y < h; y++) {
      const from = y * stride, to = y * (stride + 1) + 1;
      raw[to - 1] = filter;
      for (let i = 0; i < stride; i++) raw[to + i] = px[from + i] - (filter && i >= bytes ? px[from + i - bytes] : 0);
    }
    return deflateSync(raw, { level: 9, memLevel: 9 });
  };
  const plain = pack(0), left = pack(1);
  const data = left.length < plain.length ? left : plain;
  const chunk = (type: string, data: Uint8Array) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, bytes === 4 ? 6 : 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", data), chunk("IEND", new Uint8Array())]);
}
