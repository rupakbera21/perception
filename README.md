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

Scroll beyond the monogram or use the chapter control at the bottom. A strand of metal catches the heel. The character transforms, draws a thread from the visor and flies into the ASCII field. Follow the thread into the archive. Vertical scrolling continues the story, even if you skip every project.

In the archive, use the side windows, horizontal drag, swipe or left and right arrows to turn the wall. **Explore** moves into first person. Enlarge the screenshot, try the example, or follow the project links. **Back to archive** and Escape return to the same selection. The **///** menu jumps directly to any window or the contact scene.

Home returns to RB and End goes to the far side of the glass. The final scene mirrors the opening gesture from memory on this page only. **Let’s talk** opens Rupak’s GitHub profile. Replay at the ending retraces the path without restarting the music.

## Add a project

Add a WebP cover in `docs/art/` and one entry to `works` in `docs/archive.js`. Include `name`, `question`, `art` (the filename without extension), `alt`, `kind`, `brief` and `contribution`. Optionally supply a `repo` under rupakbera21, a full `live` URL and a `media` array. Each additional screen uses `{file, alt}` with a relative path. Add `video: true` for a clip. The index and wall use the same list. Extra projects require no new camera stops or models.

- `voyage.js` controls the reversible timeline, thread, tunnel and return to the opening surface.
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

Run `node tools/check-voyage.cjs` to check the rig, poses, media and playlist. Test both sound choices, reverse travel, the archive shortcut, Explore and Back with a keyboard, touch and pointer. Check reduced motion and the software fallback too.

For replacement matching 55-joint character models, install NumPy, SciPy and Pillow. Run `python tools/takeover.py rupak-character.glb mercury-transformed.glb` followed by `python tools/visor.py scifi-goggles.glb`. The visor fit is specific to these models. Keep original GLBs outside the site and render new fallback atlases when the camera or geometry changes.
