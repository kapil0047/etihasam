# Asset manifest

## The Living Manuscript (December 2026)

| Where | Files | Source |
| --- | --- | --- |
| Home opening film | `public/animations/etihasam/desktop/` (360 frames, 1600×900 WebP), `mobile/` (360 frames, 1024×576, and `poster.webp`) | The client's home-page film (`this_is_my_home_page_…_1080p.mp4`, 1920×1080, 24 fps, 15 s), unchanged apart from size; original kept in `assets/homepage-video/` |
| 360° Maharana Pratap on Chetak | `public/media/maharana-360/d/`, `m/` | The supplied turntable video (watermark cropped out) |

**Still needed for this design**
1. **A 360° render on a transparent or ivory background** (or a GLB model) — the turntable has a dark studio background, so it sits in a dark arched window.
2. Founder portraits, behind-the-scenes craft photographs and Club Mahindra Udaipur photographs (placeholders are labelled on the page).


## Redesign (December 2026): what is real, what is still needed

**Real client media now on the site** (downloaded from etihasam.com and optimised):

| Where | Files | Source |
| --- | --- | --- |
| Home hero, scene 01–02 | `public/media/video/hero-palace-720.mp4`, `-480.mp4`, poster `public/media/stills/palace-hand.jpg` | `IMG_1213.mp4` (Udaipur City Palace), 5–9 s |
| How History Comes Alive | `public/media/video/ch1-wear-headset.mp4`, `ch2-step-in.mp4`, `ch3-experience.mp4` | IMC 2023 film and `IMG_1213.mp4` |
| Original videos | `public/media/video/etihasam-imc-2023.mp4`, `udaipur-city-palace.mp4` | etihasam.com gallery videos |
| Stills | `public/media/stills/*.jpg` | Frames from the two original videos |
| Showcases | `public/media/showcase/*.jpg` | Gallery boards on etihasam.com |
| Logo | `public/brand/etihasam-lockup.png`, `etihasam-icon.png`, `etihasam-wordmark.png`, pillar icons | etihasam.com transparent logo files, original colours |
| Gold monument line art | `public/media/monument-lineart.png` | etihasam.com slider artwork, recoloured to champagne on transparency |
| Story pages set | `public/media/g/` (+ `md/`, `sm/`) | Built from the above; used by `/stories/[slug]` |
| Wheel of History | `public/images/wheel-of-history/` (fullscreen, `md/`, `thumb/`, `centre/`) | 18 historical images from Wikimedia Commons and The Met (licences in `docs/wheel-of-history-credits.md`), 6 frames from the client's own videos and etihasam.com, and the client's 360° Maharana Pratap on Chetak turntable |
| Flagship image | `public/media/g/maharana.jpg` (+ `md/`, `sm/`) | Frame 300 of the client's Legacy of Mewar film |

**Illustration (development art, replace when photography exists):** `public/media/art/kumbhalgarh/*.svg` and `kumbhalgarh.jpg`, drawn by `scripts/dev/paint-kumbhalgarh.py`. Labelled on the page as an illustration.

### Priority shots still needed

1. ~~Hero: an Indian boy wearing the headset~~ — now covered by the client's film. For future cuts, keep the same composition rules:
   * *Desktop 3:4 portrait, 2400 px tall, and a 9:16 mobile version, both as a 6–8 s 1080p loop (no camera shake) plus a still.*
   * Pose: three-quarter view, looking slightly upward, one hand raised as if touching something in front of him; headset is the actual device Etihasam uses, clean and lit.
   * Setting: a sandstone arch or corridor (Udaipur City Palace or Kumbhalgarh with permission), warm late-afternoon light from camera left, deep shadow behind so navy UI can sit over it.
   * Keep face, headset and both hands in the upper two-thirds of the frame (the lower third carries text on phones).
   * Guardian consent required.
2. ~~Maharana Pratap artwork for the flagship~~ — now a frame of the client's film. A production still from the actual headset experience would still be welcome for the experience page.
3. **Founder portraits** of Dhruvraj Singh Rathore and Priya Rathore, 4:5, neutral background. Until supplied, monograms are shown. Add the paths to `original.founders[].photo` in `src/content/site.ts`.
4. **Kumbhalgarh Fort showcase photographs** (event day, Maharana Pratap Jayanti) to replace the illustration.
5. **Club Mahindra Udaipur** venue photographs (with the resort's permission).
6. **Craft photographs**: music session, master tailor, weapons, actor, narration.

AI image generation was attempted for concept art but the connected Vercel team has no payment method; nothing was generated.

---

## Earlier placeholders

The supplied material contained the logo and screenshots inside the Word document, but no event photography. Every image on the site is a **development placeholder**: painted artwork with "DEVELOPMENT PLACEHOLDER" and the file's id burned into it, so none of them can be mistaken for a real photograph of an actual event.

Replace each file in `public/images/placeholders/` with a real photograph of the **same name**, and regenerate the `sm/` (480 px wide) and `md/` (1024 px wide) copies. Landscape 16:10 at 2400 px or wider is ideal unless noted. Photos of people need their consent; photos inside Kumbhalgarh Fort may need ASI permission.

| File | Used for | Photograph needed |
| --- | --- | --- |
| `stage-figure.jpg` | Flagship hero, home feature, gallery centre panel | Maharana Pratap performer inside the experience, cinematic, 16:10 |
| `fort-ramparts.jpg` | Kumbhalgarh section, ring, gallery | Kumbhalgarh Fort walls, wide landscape at dusk |
| `fort-gateway.jpg` | Ring | Fort gateway (e.g. Hanuman Pol), 16:10 or portrait |
| `stone-passage.jpg` | Ring, gallery | Stone corridor inside the fort |
| `jharokha.jpg` | Ring, gallery | Carved jharokha / window detail |
| `birth-chamber.jpg` | Kumbhalgarh story | Room associated with Maharana Pratap's birth (with ASI permission) |
| `costume-detail.jpg` | Craft section, gallery "Costume" | Costume close-up by the Jodhpur master tailor |
| `craft-tailor.jpg` | Craft section | The master tailor at work (with consent) |
| `weapons.jpg` | Craft section, gallery "Weapons" | Weapons crafted by Udaipur artisans |
| `music-recording.jpg` | Craft section, gallery "Music" / "Voice" | Music recording or narration session |
| `making-of.jpg` | Making-of section, Our Story | Development-phase / behind-the-scenes photographs |
| `audience-generations.jpg` | Audiences section | Guests of different ages experiencing the production (with consent) |
| `resort-courtyard.jpg` | Club Mahindra Udaipur venue card and gallery panel | Club Mahindra Udaipur venue (with the resort's permission) |
| `chhatri-dusk.jpg` | Ring, "The next leap" | Rajasthan heritage architecture |

Also useful:

* **Logo**: a transparent-background PNG or SVG of the Etihasam logo (the supplied file has a white background, so it currently sits on an ivory plaque).
* **Share image**: `public/og-default.jpg`, 1200×630, ideally a real flagship still with the logo.

`scripts/dev/paint-placeholders.py` regenerates the placeholders (Python + Pillow; edit its `OUT` path first).
