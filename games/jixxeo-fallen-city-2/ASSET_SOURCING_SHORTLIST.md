# Asset Sourcing Shortlist — First Vertical Slice

Status: researched candidates only. No asset has been downloaded, imported, approved, or added to the game yet. Each asset must be inspected in Blender, its current license saved with the project, and its visual fit reviewed before integration.

## Recommended character foundation

### Quaternius Universal Base Characters
- Official page: https://quaternius.com/packs/universalbasecharacters.html
- The publisher describes six humanoid base characters in male/female and teen/regular/superhero proportions, a humanoid rig, 20 hairstyles, and an average of about 13k triangles.
- The publisher labels the pack CC0 and says it is free for commercial use.
- Best use: a rigged starting base for the hero survivor, followed by custom clothing, hair refinement, face/material work, silhouette design, and game-specific animation polish.
- Important limitation: this is a base kit, not a finished Fallen City survivor. Do not ship it unchanged as the final hero character.

### Quaternius Universal Animation Library
- Official page: https://quaternius.com/packs/universalanimationlibrary.html
- The publisher describes 120+ clips on a universal humanoid rig and labels the library CC0.
- Best use: source clips for retargeting and testing Idle, Walk, Run, Jump, Land, and Interact. Confirm that the exact required clips exist in the downloaded version; author missing clips rather than faking them.
- Important limitation: retargeting, loop cleanup, foot-contact review, and in-engine validation are still required.

## Environment material and prop source

### Poly Haven
- License page: https://polyhaven.com/license
- Poly Haven states its models, textures, and HDRIs are CC0, including commercial use, with no attribution requirement.
- Best use: selected PBR surface textures, decals/material references, HDRIs for lighting tests, and individual props where a suitable item exists.
- Important limitation: Poly Haven is an asset library, not a ready-made abandoned city block. Build and art-direct the block as a coherent environment; do not assemble unrelated downloads and call that a finished level.

## Alternative character reference

### Blender Studio — Einar
- Official page: https://studio.blender.org/characters/einar/v1/
- The character page identifies the asset as CC-BY and requires credit: Einar Rig (CC-BY) Blender Foundation | studio.blender.org.
- Best use: study of layered scavenged clothing, believable character construction, and rigging workflows. It may be a candidate if the art direction and export pipeline fit.
- Important limitation: attribution is mandatory; inspect Blender version compatibility and export/retarget requirements before use.

## Decision

Preferred low-risk prototype path: evaluate Quaternius Universal Base Characters plus the Universal Animation Library as a licensed rig/animation foundation, then create a distinctive custom survivor appearance and polish the required clips. Use Poly Haven selectively for surface assets and lighting resources. Keep the city block itself custom-authored.

This is a sourcing recommendation, not an asset approval. The final visual quality gate in ART_PRODUCTION_BRIEF.md still applies. Do not deploy until actual GLBs pass visual review, Babylon.js import checks, and desktop/mobile browser QA.

## License evidence to archive before integration

- Save the official pack page or a dated PDF/screenshot showing the pack name, publisher, license, and download date.
- Save the exact license text distributed with the downloaded archive, if present.
- Record each imported model, texture, animation, and source URL in docs/ASSET_LICENSES.md.
- If an asset's license is ambiguous, conflicting, or missing, do not use it in the production build.