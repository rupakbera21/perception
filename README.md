# PERCEPTION

An interactive portfolio by Rupak Bera. The opening scene combines a liquid-metal RB monogram, moving ASCII and a soundtrack that responds to touch.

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
| sound.js, audio/ | Web Audio mixing, interactive cues and original synthesized audio |

The audio files are included. To regenerate them, install NumPy and SciPy, make FFmpeg available on your PATH, then run `python tools/score.py` from the repository root.

## Before committing changes

Test sound and muted entry, the mercury pour, a light sweep, repeated rubbing, the merge gesture and replay. Keep local configuration and credentials out of the repository.

## Through the portal

Keep scrolling after the monogram merges, or use the chapter control at the bottom. The merged RB fills the lens. A slit opens at eye level on the centered portrait. The top line scrambles between the name and role, then spreads the name as the work shortcut contracts to three slashes. The foreground splits into thin streams that meet seven winding strands on each leg. The figure braces, opens up and banks low above the glyphs. The camera stays behind the figure through the portal, following a crimson ribbon between two streams of paper. The wheel, touch and chapter controls can all reverse the sequence. Home returns to the monogram and End advances to the final project.

Choose **Selected work** or **///** to advance directly to the portfolio. NoticeSaathi, Clearday and ElectED travel out of the tunnel on alternating sides. The figure banks, brakes and turns toward each sheet. The camera passes the shoulder and the hands rise into view. Choose **View project** to transfer the metal from both hands onto the sheet and enter the project. Travel resumes in third person between stops. Escape closes the project first. The close control returns to the same point on the path.

- `voyage.js` owns the reversible timeline, curved ASCII field, mercury aperture, paper surfaces, project information and liquid transfer.
- `actor.js` animates the 55-joint rig with WebGL 2. An opaque mirrored visor follows the head joint and retracts inside the closing faceplate. The original costume and the transformed figure share a bind pose. Forty-eight skinned tendrils grow from the legs to the shoulders and close over the face. The two groups of leg coils follow separate joints and taper as the new skin reaches them. The metal uses the same studio lighting as the opening monogram. The streams follow the projected ankle joints while the coils grow.
- `rig/` holds the prepared vertex buffers, bind points, indices and textures, including the 4096 × 4096 color map from the matching 4K character export. `film/` contains a software-rendered backup of the same camera move in 12-frame atlases. This path follows scrolling but has no independent facial animation. Reduced motion uses fixed views.
- `fonts/` supplies DM Mono and Space Grotesk with their OFL licenses. DM Mono carries the animated signature.
- `art/` contains captures from the public NoticeSaathi and ElectED interfaces and a saved Clearday Impact Lab view.
- `score.js` automates a stereo pad, tuned percussion, wind, a pressure sweep and paper passes against the existing pulse. To rebuild the extra stems run `python tools/voyage_score.py` from the root.

To bake a replacement pair of matching 55-joint Tripo models, install NumPy, SciPy and Pillow, then run `python tools/takeover.py rupak-character.glb mercury-transformed.glb`. Then run `python tools/visor.py` to rebuild the shield for this head shape. Keep original models outside the public repository. If the camera, geometry or appearance changes, the software fallback also needs a new render.

Use `node tools/check-voyage.cjs` to validate geometry, all animation matrices, endpoints, media references and the project-release pose without a GPU. After changes, also check real-time rendering, software fallback, reverse scrolling and project selection with a pointer and keyboard.
