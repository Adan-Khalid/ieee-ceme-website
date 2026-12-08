# IEEE CEME website assets

Styles, scripts, and images for the IEEE Student Branch, NUST CEME website (edu.ieee.org/pk-ceme).
WordPress loads them through jsDelivr, so the WPCode snippets on the site stay small.

## v2 (live site from December 2026)

The pages are ordinary Elementor content. Each section, heading and button carries an `ieee-*` class
(Elementor > Advanced > CSS Classes), so officers edit text and images in Elementor with no code.

- The design CSS lives in WordPress: SiteOrigin CSS and Elementor > Site Settings > Custom CSS.
  It sets `--ieee-loaded`, so the loader does not fetch a second copy.
- The WPCode snippet "IEEE CEME loader v2" (JavaScript, Site Wide Header) loads the fonts and
  `v2/ieee.js` from `cdn.jsdelivr.net/gh/Adan-Khalid/ieee-ceme-website@v2.0.0/`.
- `v2/ieee.js` adds the motion layer: the 3D machine in each hero (`ieee-scene-core`, `-gearbox`,
  `-board`, `-drone`, `-motor`, `-dish`), the energy line through `ieee-node` sections, section reveals,
  rolling figures (`ieee-roll`), society symbols (`ieee-sym-ras`, `-pes`, `-cs`, `-wie`), ID-card tilt,
  and the events feed from The Events Calendar (`ieee-events-home`, `ieee-events-all`, `ieee-recaps`).
  Register buttons go to `event-registration/?event=<title>`, which pre-selects the event in the form.
  If the script cannot run, every page stays fully readable.
- `v2/assets/` holds the contour texture and the still poster of each machine, shown until the 3D
  scene is ready.

### Keeping it smooth (v2.0.1)

Most students open the site on laptops with built-in graphics, so the motion layer is built to be light:

- The 3D hero draws at most 1.5 device pixels per CSS pixel, with a 1024 shadow map that is redrawn
  every frame only while the machine opens up. If frames still run slow while the hero is on screen,
  it steps down on its own (1.25, then 1, then 0.85 pixels, and fewer shadow updates).
- three.js downloads at once, but the scene is built at the first idle moment, so it never holds up
  the first scroll. The still poster shows until then.
- The energy line lives in its own narrow layer and is uncovered by sliding a clip, and its spark is a
  separate dot moved by transform, so scrolling moves layers instead of repainting a page-tall line.
- The script adds a small `<style id="ieee-perf">` that replaces three costly effects from the design
  CSS: the header's backdrop blur (the header is now 96% white), the spark's double drop-shadow filter,
  and the featured event's running light, which is now the same gradient turned by the compositor.
- Positions are read from the layout on resize and twice a second, never in every frame.
- Inside the Elementor editor (`?elementor-preview=`) the script does nothing, so editing stays fast
  and Elementor's own markup is never rewritten while an officer edits it.

On a laptop with Intel UHD graphics this cut the graphics chip's load while scrolling from about 60% to
about 25%, and the browser's graphics process CPU time by about half.

### Sources (`v2/src/`)

- `runtime.js` is the hand-written part: reveals, energy line, events feed, tilt, and the hero mount.
- `design.html` is the Rebrand design file. The 3D machines are taken from it unchanged.
- `build.py` joins the two into `v2/ieee.js` and checks the syntax with Node:
  `python v2/src/build.py`. Edit `runtime.js`, never `v2/ieee.js` by hand. It also swaps a few exact
  snippets of the design's renderer for the lighter site versions, and stops if any is not found.
- `make_topo.py` redraws `v2/assets/topo.png` (needs Pillow).
- `poster.html?scene=core&ieee_p=0` shows one machine at rest on a transparent page. The posters are
  screenshots of it (1000 x 1000, transparent background) saved as WebP at quality 82.
- `team-tile.html?n=AK&c=0077BB` is the ID-card picture for an office bearer with no photo yet: their
  initials on their colour. Screenshot it at 240 x 300 with device scale 2 (a 480 x 600 PNG) and set it
  on the card's image in Elementor.

### Publishing a change to v2

jsDelivr stores the files of an exact version the first time they are asked for and never fetches
them again: moving a tag and purging does not change what `@v2.0.0` serves (tried on 8 December 2026;
it still serves the first v2.0.0). A version range such as `@2` is resolved again after a purge.

The loader should therefore read `@2`:

    var cdn = 'https://cdn.jsdelivr.net/gh/Adan-Khalid/ieee-ceme-website@2/v2/';

WPCode on this multisite is read-only for site admins, so this one-line change needs a network admin.
Until it is made, the site runs the first v2.0.0. Once it is made, publish a change like this:
commit, add the next tag, then clear jsDelivr's copy of the range.

    git tag v2.0.2 && git push origin v2.0.2
    curl https://purge.jsdelivr.net/gh/Adan-Khalid/ieee-ceme-website@2/v2/ieee.js

(The `v2.0.0` tag on GitHub now points at the v2.0.1 commit; jsDelivr keeps its own first copy.)

## v1 (October 2026, no longer loaded)

- `ieee.css` shared styles for every page
- `ieee.js` menu, events from The Events Calendar, office bearer badges, forms
- `hero.js` the power core on the home page (uses three.js)
- `campus.jpg` campus photo
