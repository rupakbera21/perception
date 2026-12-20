# PERCEPTION

An interactive portfolio by Rupak Bera. The opening scene combines a liquid-metal RB monogram, moving ASCII and a soundtrack that responds to touch.

[Open the portfolio](https://rupakbera21.github.io/perception/)

## Explore the scene

The black loader displays a rotating, dot-shaded icosahedron. Choose **Enter with sound** or **Enter muted** when the counter reaches 100%. The quote and title type out before the mercury arrives. With sound enabled, moving the pointer brings in the darker soundtrack. Rub a small area above the monogram to reveal the hidden layer. Stop moving and the surface closes again.

Scroll or swipe vertically to merge the letters and reverse the gesture to restore them. You can also use the up and down arrow keys. Press **M** to toggle sound or **Esc** to replay the introduction.

## Run locally

From the repository root, start a static server with Python 3.

```sh
python -m http.server 8000 --directory docs
```

On Windows you can use `py` in place of `python`. Open [localhost:8000](http://localhost:8000/). The worker and audio assets load over HTTP.

## Source

The `docs/` directory contains the complete static site and can be served directly by GitHub Pages. No build step is required.

| Files in docs/ | Purpose |
| --- | --- |
| index.html, scene.js | Layout, loading sequence, ASCII rendering and input |
| icosahedron.js | Canvas adaptation of the [Framer AsciiHero](https://framer.com/m/AsciiHero-pvQb7d.js@KNfGpIgfyzZLwQmuoUMn) icosahedron with dot shading |
| chrome.js, fluid.js | WebGL 2 mercury shader and Canvas fallback |
| flight.js, stream.js | Mercury flyby and its rendering worker |
| water.js, watcher.js | Surface deformation and the hidden figure |
| sound.js, audio/ | Web Audio mixing, interactive cues, music and synthesized effects |

## The Second Glance

Scroll beyond the monogram or use the chapter control at the bottom. A close view of the black visor opens into a portrait and a full orbit. The mercury catches the boots, climbs the character and contracts before launch. The crimson path through the ASCII field leads to screens orbiting a column of particles.

In the archive, hover or focus a thumbnail to read its question. Drag horizontally, swipe or use the left and right arrows to rotate the index. Click, tap or press Enter to open a project. Scroll through the case study, enlarge the screenshot, try the example or follow the project links. **Back** and Escape return to the archive. The **///** menu jumps directly to a selection or the contact scene.

Vertical scrolling continues the story. The watcher responds to the opening gesture, stored only for this visit, and dissolves back into the liquid RB. **Let’s talk** opens Rupak’s GitHub profile. Home returns to the monogram and End goes to contact.

## Add a project

Add a WebP cover in `docs/art/` and one entry to `works` in `docs/archive.js`. Include `name`, `question`, `art` (the filename without extension), `alt`, `kind`, `brief` and `contribution`. Optionally supply a `repo` under rupakbera21, a full `live` URL and a `media` array. Each additional screen uses `{file, alt}` with a relative path. Add `video: true` for a clip. The index and orbit use the same list. Extra projects require no new camera stops or models.

- `voyage.js` controls the reversible timeline, flight path, tunnel and return to the opening surface.
- `actor.js` drives the 55-joint WebGL 2 rig. The visor follows the head. Two groups of seven coils wrap the legs before the full-body transformation.
- `rig/` contains the prepared models and textures. `film/` provides 384 fallback poses in twelve-frame atlases. This path uses baked poses in place of live joint tracking.
- `fonts/` includes the OFL licenses for DM Mono and Space Grotesk.
- `score.js` schedules the three songs, gesture sounds, directional air and transitions on the audio clock. `sound.js` controls opt-in, typing, the mercury pour and the hidden layer.

## Music credits

Music provided by NoCopyrightSounds. The same credits are available under **/// → Music credits** on the site.

- Kim — [digital death](https://ncs.io/digitaldeath)
- Cartoon, JOZELS & KAZHI — [Like A Melody](https://ncs.io/likeamelody)
- LANCELOT, ACIGODE, SXYGX — [Loop](https://ncs.io/loop) · [Watch](https://ncs.lnk.to/loopAT/youtube)

The music belongs to the respective rights holders. The Python scripts generate the sound effects only.

## Development checks

Run `node tools/check-voyage.cjs` to check the rig, poses, media and playlist. Test both sound choices, reverse travel, the archive shortcut, project entry and Back with a keyboard, touch and pointer. Check reduced motion and the software fallback too.

For replacement matching 55-joint character models, install NumPy, SciPy and Pillow. Run `python tools/takeover.py rupak-character.glb mercury-transformed.glb` followed by `python tools/visor.py`. The visor fit is specific to these models. Keep original GLBs outside the site and render new fallback atlases when the camera or geometry changes.
