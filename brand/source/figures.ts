// The two drawings of the guide: clear space and minimum sizes, and what not to do.
import { C, doc, ground, horizontal, horizontalWidth, markAt, MARK_H, MARK_W, markArt, png, save, text, textWidth, vertical, verticalSize } from "./brand";

const note = (x: number, y: number, s: string, anchor: "start" | "middle" = "start") => text(x, y, s, { size: 22, anchor, fill: C.muted });

// Clear space: a quarter of the triangle's height on every side.
{
  const H = 200, q = H / 4, w = horizontalWidth(H), x = 110, y = 100;
  const guide = `fill="none" stroke="${C.accent}" stroke-width="2" stroke-dasharray="8 6"`;
  let b = ground(1600, 460);
  b += `<rect x="${x - q}" y="${y - q}" width="${w + 2 * q}" height="${H + 2 * q}" ${guide}/><rect x="${x}" y="${y}" width="${w}" height="${H}" ${guide} opacity=".5"/>`;
  b += horizontal(x, y, H) + note(x - q, y + H + q + 42, "Clear space: a quarter of the triangle's height");
  const X = 1190;
  b += markAt(X, 110, 16) + note(X + 150, 126, "Icon, 16 px");
  b += markAt(X, 166, 24, "mono") + note(X + 150, 186, "One color, 24 px");
  b += horizontal(X, 232, 24) + note(X + 150, 252, "Horizontal, 24 px");
  const k = 64 / verticalSize(1).h;
  b += vertical(X + verticalSize(k).w / 2, 298, k) + note(X + 150, 338, "Vertical, 64 px");
  save("images/clear-space.png", png(doc(1600, 460, b, { title: "Clear space and minimum sizes" }), 1600));
}

// What not to do
{
  const cw = 380, ch = 220, G = 20;
  const cells: [string, string, string?][] = [
    ["Do not recolor it", `<g transform="translate(142 40) scale(.25)">${markArt("flat").replaceAll("#CF59E5", "#34D399").replaceAll("#7C20F0", "#047857").replaceAll("#6A17F6", "#065F46")}</g>`],
    ["Do not stretch it", `<g transform="translate(70 62) scale(.62 .16)">${markArt("color")}</g>`],
    ["Do not rotate it", `<g transform="translate(190 92) rotate(-90) scale(.25) translate(${-MARK_W / 2} ${-MARK_H / 2})">${markArt("color")}</g>`],
    ["Do not color a part of the name", markAt(80, 66, 50) + text(140, 103, "Streamy", { size: 34, weight: "Bold", fill: C.fg }) + text(141.5 + textWidth("Streamy", 34, "Bold"), 103, "fin", { size: 34, weight: "Bold", fill: C.accent })],
    ["Do not set the name in another case", markAt(66, 66, 50) + text(128, 102, "STREAMYFIN", { size: 32, weight: "Bold", fill: C.fg })],
    ["Do not use the dark version on light", `<rect width="${cw}" height="160" fill="#FFFFFF"/>` + horizontal(76, 54, 50)],
    ["Do not add effects", `<g filter="url(#fx)">${horizontal(76, 54, 50)}</g>`],
    ["Do not put it on a busy image", `<rect width="${cw}" height="160" fill="url(#busy)"/>` + horizontal(76, 54, 50)],
  ];
  const defs = `<filter id="fx" x="-20%" y="-40%" width="140%" height="190%"><feDropShadow dx="7" dy="9" stdDeviation="0" flood-color="#F59E0B"/></filter>
<pattern id="busy" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="46" height="46" fill="#C2410C"/><rect width="23" height="46" fill="#FDE68A"/><circle cx="23" cy="23" r="11" fill="#0E7490"/></pattern>`;
  let b = `<rect width="1600" height="500" fill="#0A0A0A"/>`;
  cells.forEach(([label, art], i) => {
    const x = 10 + (i % 4) * (cw + G - 5), y = 20 + Math.floor(i / 4) * (ch + G);
    b += `<g transform="translate(${x} ${y})"><clipPath id="k${i}"><rect width="${cw}" height="160" rx="10"/></clipPath><g clip-path="url(#k${i})"><rect width="${cw}" height="160" fill="${C.surface}"/>${art}</g><path d="M6 ${184}l12 12m0 -12l-12 12" stroke="#F87171" stroke-width="3" stroke-linecap="round"/>${text(30, 197, label, { size: 21, fill: C.fg })}</g>`;
  });
  save("images/misuse.png", png(doc(1600, 500, b, { defs, title: "What not to do" }), 1600));
}
