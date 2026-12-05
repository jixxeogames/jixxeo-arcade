# Asset Sourcing Shortlist — First Vertical Slice

Status: researched candidates only. No asset has been downloaded, imported, approved, or added to the game yet. Each asset must be inspected in Blender, its current license saved with the project, and its visual fit reviewed before integration.

## Recommended city environment foundation

### Quaternius Downtown City MegaKit
- Official page: https://quaternius.com/packs/downtowncitymegakit.html
- The publisher describes 300+ modular Boston/NYC-style city pieces, seven pre-built example buildings, and optimized shared texture sets.
- The publisher labels the pack CC0 and explicitly permits personal, educational, and commercial use.
- Best use: source modular building facades, street pieces, and architectural components for the first city block. Art-direct, weather, retexture, and combine selected pieces into one coherent abandoned district.
- Important limitation: the pack is a modular city construction kit, not a finished ruined-city level. Add custom damage, debris, vegetation, abandoned vehicles, signs, lighting, collision, and a strong landmark. Verify the exact contents and license file in the downloaded archive before use.

### Quaternius Zombie Apocalypse Kit
- Official page: https://quaternius.com/packs/zombieapocalypsekit.html
- The publisher describes 60 models, including four playable characters, four enemies, two dogs, environmental/vehicle models, and 20 animations per playable character.
- The publisher labels the pack CC0 and permits personal and commercial use.
- Best use: evaluate selected environmental props, vehicles, NPC/enemy references, and animation clips as optional ingredients for the vertical slice.
- Important limitation: do not substitute its stock characters for the designed Jixxeo hero without customization and visual approval. Confirm rig compatibility, animation names, texture quality, and current archive contents before integration.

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

## Decision and production order

1. Evaluate the Downtown City MegaKit as the primary architecture source for the first block.
2. Evaluate Universal Base Characters as a rigged starting point for a custom Jixxeo survivor.
3. Evaluate the Universal Animation Library and/or Zombie Apocalypse Kit for compatible motion clips and selected props.
4. Build the block as an original abandoned district: damaged facades, debris, vegetation, street dressing, vehicles, lighting, and a landmark must be art-directed together.
5. Customize the hero's silhouette, face, hair, layered outfit, materials, and animation polish before calling it final.
6. Export optimized GLBs, then validate import, collisions, spawn marker, animation groups, desktop controls, and Android performance.

This is a sourcing recommendation, not an asset approval. The final visual quality gate in ART_PRODUCTION_BRIEF.md still applies. Do not deploy until actual GLBs pass visual review, Babylon.js import checks, and desktop/mobile browser QA.

## License evidence to archive before integration

- Save the official pack page or a dated PDF/screenshot showing the pack name, publisher, license, and download date.
- Save the exact license text distributed with the downloaded archive, if present.
- Record each imported model, texture, animation, and source URL in docs/ASSET_LICENSES.md.
- If an asset's license is ambiguous, conflicting, or missing, do not use it in the production build.
