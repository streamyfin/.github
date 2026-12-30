// Frame one store screenshot: bun shot.ts iphone "Caption" capture.png out.png
import { readFileSync, writeFileSync } from "node:fs";
import { png } from "./brand";
import { SHOTS, shot, type ShotKind } from "./templates";
const [kind, caption, file, out] = process.argv.slice(2);
if (!(kind in SHOTS) || !out) throw new Error(`usage: bun shot.ts ${Object.keys(SHOTS).join("|")} "Caption" capture.png out.png`);
const mime = /\.jpe?g$/i.test(file) ? "jpeg" : "png";
const uri = `data:image/${mime};base64,${readFileSync(file).toString("base64")}`;
writeFileSync(out, png(shot(kind as ShotKind, caption, uri), SHOTS[kind as ShotKind].w, { opaque: true }));
