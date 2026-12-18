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
