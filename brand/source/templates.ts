// One function per surface. Each returns a complete SVG at the exact size asked by the surface.
import { C, centredMark, doc, ground, halo, horizontal, horizontalName, horizontalWidth, markAt, MARK_DEFS, MARK_H, MARK_W, TAG_L1, TAG_L2, TAGLINE, text, textWidth, type Tone, type Variant } from "./brand";
import { HAT_ON_MARK } from "./season";

const markW = (H: number) => (H * MARK_W) / MARK_H;
type Line = { s: string; dy: number; size: number; weight?: "Regular" | "Medium" | "SemiBold"; fill?: string };

/** Centred lockup on the halo ground, with lines of text under it. */
function plate(w: number, h: number, H: number, y: number, r: number, lines: Line[] = [], tone: Tone = "dark") {
  const x = (w - horizontalWidth(H)) / 2;
  return ground(w, h, tone) + halo(x + markW(H) / 2, y + H / 2, r, tone) + horizontal(x, y, H, { tone }) +
    lines.map((l) => text(w / 2, y + H + l.dy, l.s, { size: l.size, weight: l.weight, fill: l.fill, anchor: "middle" })).join("");
}

/** For READMEs that write their own sentence under the banner. */
export const githubBannerPlain = () => doc(1280, 320, plate(1280, 320, 124, 98, 360));
export const githubBanner = (tone: Tone = "dark") =>
  doc(1280, 320, plate(1280, 320, 104, 72, 340, [{ s: TAGLINE, dy: 58, size: 27, fill: tone === "dark" ? C.muted : C.mutedOnLight }], tone));
const shareLines = (k: number): Line[] => [
  { s: TAG_L1, dy: 98 * k, size: 46 * k, weight: "Medium", fill: C.fg },
  { s: TAG_L2, dy: 154 * k, size: 46 * k, weight: "Medium", fill: C.fg },
];
export const shareSite = () => doc(1200, 630, plate(1200, 630, 150, 122, 520, [...shareLines(1), { s: "streamyfin.app", dy: 246, size: 28 }]));
export const shareGithub = () => doc(1280, 640, plate(1280, 640, 160, 146, 540, shareLines(1.05)));
export const googlePlay = () => doc(1024, 500, plate(1024, 500, 118, 122, 430, [
  { s: TAG_L1, dy: 76, size: 35, weight: "Medium", fill: C.fg }, { s: TAG_L2, dy: 119, size: 35, weight: "Medium", fill: C.fg }]));
export const plugin = () => doc(1920, 1080, plate(1920, 1080, 250, 350, 820, [{ s: "Plugin for Jellyfin", dy: 134, size: 64 }]));
/** Android TV launcher tile, read from a couch: the lockup alone, as large as it can be. */
export const androidTv = () => doc(320, 180, plate(320, 180, 54, 63, 160));
/** tvOS blurs and mirrors the edges, so everything stays in the middle. */
export const topShelfWide = () => doc(2320, 720, plate(2320, 720, 230, 184, 760, [{ s: TAGLINE, dy: 118, size: 54 }]));
export const topShelf = () => doc(1920, 720, plate(1920, 720, 230, 184, 760, [{ s: TAGLINE, dy: 118, size: 54 }]));

/** Square avatar. The mark stays inside the circle that Discord crops to. */
export function avatar(o: { hat?: boolean; plain?: boolean; H?: number } = {}) {
  const H = o.H ?? (o.hat ? 262 : 286);
  const cy = o.hat ? 282 : 256;
  return doc(512, 512, ground(512, 512) + (o.plain ? "" : halo(256, cy, 330)) + centredMark(256, cy, H, "color", "dark", o.hat ? HAT_ON_MARK : ""));
}
/** The app icon as published: flat #2E2E2E tile, no halo. Shown in mock-ups only, the app keeps its own files. */
export const appIcon = () => doc(512, 512, `<rect width="512" height="512" fill="#2E2E2E"/>` + centredMark(256, 256, 286));
/** Opaque square for touch icons and web manifests. The maskable one is smaller, to fit the safe circle. */
export const touchIcon = (H = 348) => doc(512, 512, ground(512, 512) + markAt(256 - markW(H) / 2 + H * 0.035, 256 - H / 2, H));
/**
 * Lockup for the Cast receiver: over any backdrop, so white name and a soft shadow, as its banner has always had.
 * The wide glow is for the white name only, and the right margin leaves it room: a blur cut by the edge of the
 * picture shows as a box on a light backdrop.
 */
export function castBanner() {
  const P = 21, RIGHT = 53, w = P + horizontalWidth(MARK_H) + RIGHT, h = MARK_H + 2 * P;
  const name = horizontalName(P, P, MARK_H).replaceAll(`fill="${C.fg}"`, `fill="${C.white}"`);
  const box = `filterUnits="userSpaceOnUse" x="0" y="0" width="${Math.ceil(w)}" height="${h}" color-interpolation-filters="sRGB"`;
  const defs = `<filter id="contact" ${box}><feGaussianBlur in="SourceAlpha" stdDeviation="8"/><feComponentTransfer><feFuncA type="linear" slope="0.5"/></feComponentTransfer></filter>
<filter id="glow" ${box}><feGaussianBlur in="SourceAlpha" stdDeviation="20"/><feComponentTransfer><feFuncA type="linear" slope="0.55"/></feComponentTransfer></filter>
<g id="name">${name}</g>
<g id="lockup">${markAt(P, P, MARK_H)}<use href="#name"/></g>`;
  return doc(w, h, `<use href="#name" filter="url(#glow)"/><use href="#lockup" filter="url(#contact)"/><use href="#lockup"/>`, { defs: `${MARK_DEFS}\n${defs}` });
}
/** Square transparent tile, for favicons. The mark touches top and bottom. */
export const favicon = (variant: Variant = "color") => doc(512, 512, markAt((512 - markW(496)) / 2, 8, 496, variant));

export type Shot = { w: number; h: number; caption: string; sub?: string; image?: string; screen: [number, number]; screenW: number; radius: number; top: number; landscape?: boolean };
/** Store screenshot: caption on top, device below. Without an image the screen is left as a slot. */
export function storeShot(s: Shot) {
  const [sw, sh] = s.screen;
  const k = s.screenW / sw;
  const x = (s.w - s.screenW) / 2, H = sh * k, b = Math.round(s.screenW * (s.landscape ? 0.008 : 0.016));
  if (textWidth(s.caption, Math.min(s.w, s.h) * 0.074, "SemiBold") > s.w * 0.9) throw new Error(`caption too long for ${s.w} px: ${s.caption}`);
  const body = ground(s.w, s.h) + halo(s.w / 2, s.top + H * 0.32, Math.max(s.w, H) * 0.62) +
    text(s.w / 2, s.top * (s.sub ? 0.5 : 0.6), s.caption, { size: Math.min(s.w, s.h) * 0.074, weight: "SemiBold", fill: C.fg, anchor: "middle" }) +
    (s.sub ? text(s.w / 2, s.top * 0.5 + Math.min(s.w, s.h) * 0.068, s.sub, { size: Math.min(s.w, s.h) * 0.042, anchor: "middle" }) : "") +
    `<rect x="${x - b}" y="${s.top - b}" width="${s.screenW + 2 * b}" height="${H + 2 * b}" rx="${s.radius + b}" fill="#0A0A0A" stroke="#3F3F46" stroke-width="${Math.max(2, b / 6)}"/>` +
    (s.image
      ? `<clipPath id="screen"><rect x="${x}" y="${s.top}" width="${s.screenW}" height="${H}" rx="${s.radius}"/></clipPath><image clip-path="url(#screen)" x="${x}" y="${s.top}" width="${s.screenW}" height="${H}" preserveAspectRatio="xMidYMin slice" href="${s.image}"/>`
      : `<rect id="screenshot-slot" x="${x}" y="${s.top}" width="${s.screenW}" height="${H}" rx="${s.radius}" fill="${C.raised}"/>`);
  return doc(s.w, s.h, body, { title: s.caption });
}

/** Store screenshot sizes. Phone and tablet leave room for a caption, TV gets a thin band. */
export const SHOTS = {
  iphone: { w: 1290, h: 2796, screen: [1290, 2796], screenW: 1010, radius: 120, top: 520 },
  ipad: { w: 2064, h: 2752, screen: [2064, 2752], screenW: 1680, radius: 56, top: 430 },
  "android-phone": { w: 1080, h: 1920, screen: [1080, 2400], screenW: 670, radius: 60, top: 330 },
  tv: { w: 1920, h: 1080, screen: [1920, 1080], screenW: 1440, radius: 18, top: 210, landscape: true },
} as const satisfies Record<string, Omit<Shot, "caption">>;
export type ShotKind = keyof typeof SHOTS;
export const shot = (kind: ShotKind, caption: string, image?: string) => storeShot({ ...SHOTS[kind], screen: [...SHOTS[kind].screen], caption, image });
