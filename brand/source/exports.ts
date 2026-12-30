// Write every export at the size its surface asks for, and check that size.
import { doc, markArt, MARK_W, png, save } from "./brand";
import * as T from "./templates";

const report: string[] = [];
function out(path: string, svg: string, w: number, h: number, o: { grain?: boolean; opaque?: boolean } = {}) {
  const data = png(svg, w, o);
  const b = Buffer.from(data);
  const got = `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
  if (got !== `${w}x${h}`) throw new Error(`${path}: wanted ${w}x${h}, got ${got}`);
  save(`exports/${path}`, data);
  report.push(`${path}\t${w}x${h}\t${(b.length / 1024).toFixed(0)} KB`);
  return data;
}
/** ICO that holds PNG images, read by every current browser. */
function ico(path: string, images: [number, Uint8Array][]) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(([px, d], i) => {
    const o = 6 + 16 * i;
    head.set([px, px, 0, 0], o);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(d.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += d.length;
  });
  save(`exports/${path}`, Buffer.concat([head, ...images.map(([, d]) => d)]));
  report.push(`${path}\t${images.map(([p]) => p).join(", ")}\t${(offset / 1024).toFixed(0)} KB`);
}

const groups: Record<string, () => void> = {
  // READMEs and link previews show these smaller than they are, hence the grain.
  github() {
    out("github/banner.png", T.githubBanner(), 1280, 320, { grain: true, opaque: true });
    out("github/banner@2x.png", T.githubBanner(), 2560, 640, { grain: true, opaque: true });
    out("github/banner-on-light.png", T.githubBanner("light"), 1280, 320, { grain: true, opaque: true });
    out("github/banner-plain.png", T.githubBannerPlain(), 1280, 320, { grain: true, opaque: true });
    out("github/banner-plain@2x.png", T.githubBannerPlain(), 2560, 640, { grain: true, opaque: true });
    out("share/share-github-1280x640.png", T.shareGithub(), 1280, 640, { grain: true, opaque: true });
    out("share/share-site-1200x630.png", T.shareSite(), 1200, 630, { grain: true, opaque: true });
  },
  square() {
    out("avatar/avatar-512.png", T.appIcon(), 512, 512);
    out("avatar/season/avatar-winter-512.png", T.appIcon({ hat: true }), 512, 512);
    save("exports/favicon/favicon.svg", T.favicon());
    const small = [16, 32, 48].map((px) => [px, out(`favicon/favicon-${px}x${px}.png`, T.favicon(), px, px)] as [number, Uint8Array]);
    ico("favicon/favicon.ico", small);
    out("favicon/favicon-96x96.png", T.favicon(), 96, 96);
    out("favicon/apple-touch-icon-180.png", T.touchIcon(), 180, 180);
    out("favicon/web-app-192.png", T.touchIcon(), 192, 192);
    out("favicon/web-app-512.png", T.touchIcon(), 512, 512);
    out("favicon/web-app-maskable-512.png", T.touchIcon(286), 512, 512);
  },
  tv() {
    out("tv/android-tv-banner-640x360.png", T.androidTv(), 640, 360, { opaque: true });
    out("tv/top-shelf-1920x720.png", T.topShelf(), 1920, 720, { opaque: true });
    out("tv/top-shelf-wide-2320x720.png", T.topShelfWide(), 2320, 720, { opaque: true });
  },
  tv2x() {
    out("tv/top-shelf-3840x1440.png", T.topShelf(), 3840, 1440, { opaque: true });
    out("tv/top-shelf-wide-4640x1440.png", T.topShelfWide(), 4640, 1440, { opaque: true });
  },
  stores() {
    out("stores/google-play-feature-1024x500.png", T.googlePlay(), 1024, 500, { opaque: true });
    out("stores/google-play-tv-banner-1280x720.png", T.androidTv(), 1280, 720, { opaque: true });
    out("stores/google-play-icon-512.png", T.appIcon(), 512, 512);
    for (const kind of Object.keys(T.SHOTS) as T.ShotKind[]) {
      const s = T.SHOTS[kind];
      out(`stores/frames/frame-${kind}-${s.w}x${s.h}.png`, T.shot(kind, "One short benefit"), s.w, s.h, { opaque: true });
    }
  },
  products() {
    out("plugin/plugin-1920x1080.png", T.plugin(), 1920, 1080, { opaque: true });
    out("app/streamyfin-client-badge.png", doc(MARK_W, 414.6, markArt("color")), 691, 746);
    save("exports/cast/banner.svg", T.castBanner());
    save("exports/cast/logo.svg", T.favicon());
  },
};
const only = process.argv[2];
if (only) {
  groups[only]();
  console.log(report.join("\n"));
} else {
  // One process per group: the large images are slow to draw one after the other.
  const runs = Object.keys(groups).map((g) => Bun.spawn(["bun", import.meta.path, g], { stdout: "inherit", stderr: "inherit" }));
  if ((await Promise.all(runs.map((r) => r.exited))).some((code) => code !== 0)) process.exit(1);
}
