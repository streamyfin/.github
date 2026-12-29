# Streamyfin brand

How Streamyfin looks and speaks wherever it appears: GitHub, the stores, the website, the docs, TVs, Discord.
Take the files from this folder. Do not redraw the logo, and do not crop it out of a screenshot.

![Streamyfin banner](exports/github/banner@2x.png)

**In a hurry?**

| I need | Take |
| --- | --- |
| The logo on a dark background | [`masters/streamyfin-horizontal--color-on-dark.svg`](masters/streamyfin-horizontal--color-on-dark.svg) |
| The logo on a light background | [`masters/streamyfin-horizontal--color-on-light.svg`](masters/streamyfin-horizontal--color-on-light.svg) |
| Only the icon | [`masters/streamyfin-icon--color-on-dark.svg`](masters/streamyfin-icon--color-on-dark.svg) |
| An avatar | [`exports/avatar/avatar-512.png`](exports/avatar/avatar-512.png) |
| An image for a shared link | [`exports/share/`](exports/share) |

## Logo

The logo is a play triangle with a wave, next to the name. The name is drawn as outlines, so no font is needed
to show it.

File names read `streamyfin-{layout}--{treatment}-on-{background}.svg`.

| Part | Values | When |
| --- | --- | --- |
| Layout | `horizontal` | First choice, wherever it fits |
| | `vertical` | Narrow or square spaces |
| | `icon` | Avatars, favicons, and anywhere the name is already written beside it |
| Treatment | `color` | First choice |
| | `flat` | Where gradients print or compress badly: stickers, embroidery, some printers |
| | `mono` | One ink only: engraving, monochrome system icons |
| Background | `on-dark`, `on-light` | The background you place it on, not the color of the logo |

The `color` and `flat` icons are the same on both backgrounds. Both files exist so that the name is always predictable.
On the brand purple, use `mono-on-dark`.

### Clear space and minimum sizes

![Clear space and minimum sizes](images/clear-space.png)

- **Clear space**: keep a quarter of the triangle's height free on every side.
- **Minimum height on screen**: icon 16 px, one-color icon 24 px, horizontal 24 px, vertical 64 px. Under 24 px, use
  the icon alone.
- A play triangle looks centered when it sits slightly to the right. The avatars and icons here already do that,
  so do not center them again.

### What not to do

![Eight ways not to use the logo](images/misuse.png)

One exception to "no effects": over a moving picture, such as the Cast receiver, use
[`exports/cast/banner.svg`](exports/cast/banner.svg), which carries a soft shadow so the name stays readable.

## Name

- Write **Streamyfin**: one word, capital S, the rest in lowercase. Not "StreamyFin", not "streamyfin", except in
  code and addresses.
- Say what it is: "Streamyfin, a Jellyfin client".
- Jellyfin is a separate project. Write its name in plain text, do not put its logo in our images, and do not
  suggest that it makes or endorses Streamyfin.

## License of the name and logo

The Streamyfin name and logo are all rights reserved. The Mozilla Public License of the app and the plugin does not
cover them.

- Anyone can use them to write about Streamyfin or to link to it.
- A fork needs its own name and its own logo.

## Colors

| Name | Value | Use |
| --- | --- | --- |
| Primary | `#9334E9` | The brand purple: buttons, the halo, purple text on white |
| Primary dark | `#7E22CE` | Hover and pressed states, small purple text on white |
| Accent | `#C084FC` | Purple text and links on dark |
| Surface | `#171717` | Background of every brand image, name on light |
| Surface raised | `#262626` | Cards and tiles on Surface |
| Black | `#000000` | Full-screen video |
| Foreground | `#ECEDEE` | Name and text on dark |
| Foreground muted | `#9CA3AF` | Secondary text on dark |
| White | `#FFFFFF` | Light background |

Contrast, by the WCAG formula. Normal text needs 4.5.

| Text | Background | Ratio |
| --- | --- | --- |
| Foreground | Surface | 15.3 |
| Foreground muted | Surface | 7.1 |
| Foreground muted | Surface, at the center of the halo | 4.5 |
| Accent | Surface | 6.8 |
| **Primary** | **Surface** | **3.3: not for text, use Accent** |
| Primary | White | 5.4 |
| Primary dark | White | 7.0 |
| White | Primary | 5.4 |

The logo has its own colors, which are not for interface use:

| Part | `color` | `flat` |
| --- | --- | --- |
| Ring | `#BC4AF1` to `#E369DB`, left to right | `#CF59E5` |
| Wave | `#9529EB` to `#6216F7`, top to bottom | `#7C20F0` |
| Inside | `#5D11FA` to `#8F28EC`, top to bottom | `#6A17F6` |
| Fold | `#E166DE` to `#CC58E9`, left to right | `#CF59E5` |

## Typeface

[Figtree](https://github.com/erikdkennedy/figtree), under the SIL Open Font License 1.1. The files and the licence are
in [`fonts/figtree/`](fonts/figtree).

| Weight | Use |
| --- | --- |
| Bold | The name in the logo, already drawn |
| SemiBold | Titles and store captions |
| Medium | The sentence, when it is the main text of an image |
| Regular | Secondary text |

This is for brand images. The app and the website keep their own text fonts.

## Backgrounds

- **Dark is the default**: Surface with a soft purple halo behind the triangle, everything centered.
- **On light**: white, a much fainter halo, the name in `#171717`.
- The halo is a circle of Primary at 44 % in the center (Accent at 34 % on light) that fades to nothing. It sits behind
  the triangle, not behind the whole logo.
- One halo per image. No other pattern, gradient or picture behind the logo.
- The app icon keeps its own `#2E2E2E` background.

## Words

| Version | Text | Length | Where |
| --- | --- | --- | --- |
| Short | Your Jellyfin, on every screen | 30 of 30 | App Store subtitle |
| The sentence | Your Jellyfin library, beautifully at home on every screen | 58 of 80 | Google Play short description, README, website, share images |
| Promotion | A free and open source Jellyfin client for iPhone, iPad, Android, Apple TV and Android TV. Stream from your own server, or download and watch offline. | 150 of 170 | App Store promotional text |
| Long | Streamyfin is a free and open source Jellyfin client. Movies and shows on iPhone, iPad, Android, Apple TV and Android TV, plus music and audiobooks on phones. Stream from your own server, or download and watch offline. | 218 | First lines of the store descriptions, GitHub profile, docs home |

Use them as they are. No full stop after the first two. Text says what the app does, without "best", "ultimate" or a
comparison with another client.

## Ready-made images

| Surface | File | Size |
| --- | --- | --- |
| README banner, with the sentence | `exports/github/banner.png`, `banner@2x.png` | 1280 × 320, 2560 × 640 |
| README banner, name only | `exports/github/banner-plain.png`, `banner-plain@2x.png` | 1280 × 320, 2560 × 640 |
| Banner for a light page | `exports/github/banner-on-light.png` | 1280 × 320 |
| GitHub share image | `exports/share/share-github-1280x640.png` | 1280 × 640 |
| Website share image | `exports/share/share-site-1200x630.png` | 1200 × 630 |
| Avatar, GitHub and Discord | `exports/avatar/avatar-512.png` | 512 × 512 |
| Favicons, touch and web app icons | `exports/favicon/` | 16 to 512 |
| Android TV launcher banner | `exports/tv/android-tv-banner-640x360.png` | 640 × 360, sharp in 4K and smooth in 1080p |
| Apple TV Top Shelf | `exports/tv/top-shelf-*.png` | 1920 × 720 and 2320 × 720, each also at 2x |
| Google Play icon, feature graphic, TV banner | `exports/stores/google-play-*.png` | 512 × 512, 1024 × 500, 1280 × 720 |
| Plugin image in the Jellyfin catalog | `exports/plugin/plugin-1920x1080.png` | 1920 × 1080 |
| Cast receiver | `exports/cast/banner.svg`, `logo.svg` | vector |
| Streamyfin in the Jellyfin dashboard | `exports/app/streamyfin-client-badge.png` | 691 × 746 |

Use the name-only banner when the README writes its own sentence just below it, so nothing is said twice.

### READMEs

Every repository opens the same way, so people know where they are:

1. `streamyfin-github-banner.png`, full width, read from the root of this repository.
2. The name of the project as the title, centered. The app and the organization page write the sentence instead.
3. One line that says what it is and who it is for.
4. A few flat badges, only those that help: release, Discord, Reddit.

Then the sections that apply, in this order: what it does, install or run it, contribute, questions and bugs, license.
Only write what is true today, and link to the documentation rather than copy it.

### Store screenshots

![Empty iPhone frame](exports/stores/frames/frame-iphone-1290x2796.png)

One benefit per screenshot, in a few words, above the device. Use captures of the current version, in the language of the
listing, without a frame of their own.

```bash
cd source
bun install
bun shot.ts iphone "Your library, at home" capture.png store-1.png
```

The first word is `iphone` (1290 × 2796), `ipad` (2064 × 2752), `android-phone` (1080 × 1920) or `tv` (1920 × 1080). A
caption that does not fit stops the command. For Android tablets, upload the capture alone: Google Play asks for no added
text there.

## Seasons

- **When**: December 1 to January 6.
- **Where**: Discord and the website header. Nowhere else: not the stores, the app icon, GitHub or the docs.
- **What**: one accessory placed on the official logo, whose shape and colors do not change.

The files are in [`masters/season/`](masters/season) and [`exports/avatar/season/`](exports/avatar/season). They are for dark
backgrounds only, because the hat has white fur. On January 7, put the normal file back.

## Change or rebuild a file

Everything here is drawn by the scripts in [`source/`](source). Change the script, not the exported file.

```bash
cd source
bun install
bun run build
```

The build stops if an image does not have the size its surface asks for.
