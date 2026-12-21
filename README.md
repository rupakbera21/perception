# PERCEPTION

[Explore Rupak Bera’s portfolio](https://rupakbera21.github.io/perception/)

Choose whether to use sound before the countdown. **Skip intro** goes straight to the mercury monogram and keeps your audio choice. As the icosahedron passes the camera, the opening line gives way to the mercury RB. Scroll down to bring the letters together and pull back up to separate them.

The camera follows the mercury as the monogram opens to reveal Rupak, then orbits him during the transformation. It tracks the wrist and visor before pulling back for the flight. The return journey follows the thread over the planet, where a stream of mercury forms the monogram again. Story text travels through masks tied to the same scroll positions in both directions.

## Navigation

- Scroll, swipe vertically, use the arrow keys or press the chapter button to travel. The upper-left button toggles fullscreen or hides the controls if fullscreen is unavailable. **M** toggles audio.
- Follow the crimson thread through the floating gate. The violet light in the doorway surrounds the archive, with drifting pockets of particles along the spine. In first person, descend the spine or drag horizontally to rotate between projects. Use the previous and next buttons for one project at a time. Click the centered artwork or **View project** to open its case study. Related projects keep you in the archive.
- **Category view** is available inside the portal. Drag the central dot to All for every project or to a category to filter. You can also tap labels directly. On desktop the other three spokes open the character, contact scene and spine. Hover to preview a project, or tap a folder to open it. Next steps through the active group. **3D gallery** restores the spiral at the selected project. **Exit gallery** takes the return gate to the sunrise, as does continuing past the last project.
- **///** opens project shortcuts, contact and music credits. **Home** and **End** jump to the monogram and the contact scene.
- In the final scene click the monogram or **Ask a question**. Rub across the glass and nearby stars to uncover a mechanical face and circuit board. Choose from two sets of six questions with **More topics**, or type a question. Answers stay visible with two suggested follow-ups. Ask about any public project by name, then try “How does it work?” or “What inspired it?” **More questions** returns to the topic list. **Return to RB** closes the portrait. The portrait answers from a local set of portfolio facts and reads replies with browser speech synthesis when available and enabled. **Let’s talk** opens GitHub.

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
| index.html, scene.js, voyage.css, type.css | Input, adaptive quality, opening sequence and typography (Space Grotesk, Geist and Geist Mono) |
| icosahedron.js | Canvas adaptation of the [Framer AsciiHero](https://framer.com/m/AsciiHero-pvQb7d.js@KNfGpIgfyzZLwQmuoUMn) icosahedron with opaque silver facets |
| chrome.js, fluid.js, flight.js, stream.js | Mercury shaders, flyby and worker |
| water.js, watcher.js, cosmos.js, gate.js | Fluid displacement, orbital sky, portal camera, gate mesh, tunnel, glass portrait and spine |
| voyage.js, actor.js | Camera and character choreography, joint animation and visor |
| archive.js, archive.css, directory.js, lettering.js | Project data, the two viewing modes and local Q&A |
| score.js, sound.js | Gapless music scheduling, low-pass modulation, echoes, pressure pulses and pointer sound |

## Add a project

Add a landscape WebP illustration in `docs/art/covers/` and one entry to `works` in `docs/archive.js`. Include a public GitHub `repo`, `group` (Apps, Web, Data or Code), `name`, `question`, `art` (the filename without extension), `alt`, `kind`, `brief` and `decision`. Set `demo: true` only for projects with an interactive example and an additional screenshot in `docs/art/`. Card titles render over the cover as live text. Optionally supply a full `live` URL and a `media` array. Each additional screen uses `{file, alt}` with a relative path. Add `video: true` for a clip. Both views share the same list and generate their stops from it.

The `rig/` directory holds the packed 55-joint character, visor, alloy body, tendrils, spine mesh and textures. Browsers without WebGL 2 use pre-rendered views and a sequence of 384 poses from `film/`. To prepare a replacement spine with Blender, run `blender -b -t 4 -P tools/spine.py -- human-spine.glb` from the repository root. Supply the source GLB separately.

The gate uses the supplied Tripo model. Run `python tools/gate.py "portal gate 3d model.glb"` with NumPy and Pillow to regenerate the WebGL buffers and texture. The two WebP fallback renders are separate from this step. The gate camera in `gate.js` controls the projected opening, ribbon direction and stereo air column. The portal sounds use synthesized filtered noise and pitch sweeps.

## Music credits

Music provided by NoCopyrightSounds. The same credits are available under **/// → Music credits** on the site.

- Kim — [digital death](https://ncs.io/digitaldeath)
- Cartoon, JOZELS & KAZHI — [Like A Melody](https://ncs.io/likeamelody)
- LANCELOT, ACIGODE, SXYGX — [Loop](https://ncs.io/loop) · [Watch](https://ncs.lnk.to/loopAT/youtube)

The music belongs to the respective rights holders. The space ambience uses Spaceship Hum (Deep) from [TuneTank](https://tunetank.com/).

## Development checks

Run `node tools/check-voyage.cjs` to check the rig, poses, media and playlist. Test both sound choices, reverse travel, the archive shortcut, project entry and Back with a keyboard, touch and pointer. Check reduced motion and the software fallback too.

For replacement matching 55-joint character models, install NumPy, SciPy and Pillow. Run `python tools/takeover.py rupak-character.glb mercury-transformed.glb` followed by `python tools/visor.py`. The visor fit is specific to these models. Keep original GLBs outside the site and render new fallback atlases when the camera or geometry changes.

## Core security

The public page stays static. The dashboard uses Supabase Auth and checks live sessions and verified factors in Postgres. Under **Core → Settings → Set up authenticator**, save the time-based setup key securely and enter the first code from your device. Once verified, email and password sign-ins both require the second step. Keep an independent backup of your authenticator and access to the Supabase project. Never paste keys, OTPs or sign-in links into support chats. Sign out other sessions from Settings if needed. An idle dashboard locks after 30 minutes.

New files go into private storage through the media function. Removing or hiding a listing keeps its upload for restoration. If no live item uses it, the public media route stops serving it. A short-lived private preview can still be valid for two minutes. Files originally bundled in Git and downloaded copies remain public. Never upload confidential content to publish it.

For a fresh installation adapt the origin and project settings, populate the private owner allowlist, provision the confirmed Auth account, and apply the schema before the hardening and traffic migrations. Deploy the collect and media handlers before applying the cutover migration. Both handlers accept public requests. Uploads require a verified owner token, and reads require a published reference. No service credentials belong in the browser or Git.

Run the tests on Node 24 with `node --test tools/*.test.mjs`. The browser smoke test uses Chrome and Playwright Core with stubbed remote services. CI checks code, history and application behaviour with read-only GitHub permissions. The pattern scan does not cover every possible credential or binary file.
