// Write the master files: 18 logos (layout, treatment, ground) and the winter set.
import { doc, horizontal, horizontalWidth, MARK_H, MARK_W, markArt, save, type Tone, type Variant, vertical, verticalSize } from "./brand";
import { HAT, HAT_ON_MARK } from "./season";

const H = MARK_H;
for (const tone of ["dark", "light"] as Tone[]) {
  for (const variant of ["color", "flat", "mono"] as Variant[]) {
    const v = verticalSize(H);
    const o = { variant, tone };
    save(`masters/streamyfin-icon--${variant}-on-${tone}.svg`, doc(MARK_W, H, markArt(variant, tone)));
    save(`masters/streamyfin-horizontal--${variant}-on-${tone}.svg`, doc(horizontalWidth(H), H, horizontal(0, 0, H, o)));
    save(`masters/streamyfin-vertical--${variant}-on-${tone}.svg`, doc(Math.max(v.w, MARK_W), v.h, vertical(Math.max(v.w, MARK_W) / 2, 0, H, o)));
  }
}
// The hat needs room above and to the left of the mark.
const PAD = { l: 60, t: 130 };
const shift = (inner: string) => `<g transform="translate(${PAD.l} ${PAD.t})">${inner}</g>`;
save("masters/season/streamyfin-icon--winter-on-dark.svg", doc(MARK_W + PAD.l, H + PAD.t, shift(markArt("color") + HAT_ON_MARK)));
save("masters/season/streamyfin-horizontal--winter-on-dark.svg", doc(horizontalWidth(H) + PAD.l, H + PAD.t, shift(horizontal(0, 0, H, { extra: HAT_ON_MARK }))));
save("masters/season/winter-hat.svg", doc(260, 190, `<g transform="translate(108 162)">${HAT}</g>`, { title: "Winter hat" }));
