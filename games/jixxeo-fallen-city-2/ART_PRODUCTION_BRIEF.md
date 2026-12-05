# Fallen City 2 — First Vertical Slice Art Brief

## Goal

Create the first quality-gated playable slice for the browser game **Jixxeo: Fallen City 2**. The visual target is an original, stylized-realistic abandoned American city with approachable social-sandbox character proportions. It may take broad inspiration from the readability and friendliness of social sandbox games, but must not copy Roblox, Brookhaven, their characters, maps, logos, or proprietary assets.

This brief is an asset production contract. Do not substitute primitive meshes, graybox geometry, or unlicensed marketplace downloads for final art.

## Delivery and runtime constraints

- Target: desktop and mobile browsers.
- Runtime: Babylon.js, TypeScript, glTF 2.0 / GLB.
- Authoring: Blender.
- Deliver source .blend files plus optimized .glb exports and texture sources.
- Use PBR materials; keep texture count, shader complexity, draw calls, and polygon budgets appropriate for mid-range Android devices.
- Use real-world scale: player approximately 1.7–1.9 m tall; doors approximately 2.1 m.
- Apply transforms, use consistent forward/up axes, and verify the exported GLB in a clean scene.
- All third-party assets must have documented licenses and attribution obligations in docs/ASSET_LICENSES.md.

## Asset A — Player survivor

### Art direction
A distinctive, appealing, readable human survivor character. Stylized proportions are welcome, but the result must have a designed silhouette, recognizable face, intentional hair, layered clothing, footwear, and authored material detail. Avoid blocky primitive assembly, featureless mannequins, and generic untextured low-poly figures.

### Required model quality
- One skinned humanoid mesh or a small, deliberately separated set of skinned clothing/accessory meshes.
- Clean deformation topology at shoulders, elbows, hips, knees, and neck.
- UV-unwrapped with authored PBR textures or carefully authored material assignments.
- Face with visible eyes, brows, nose, and mouth; hair with a designed shape.
- Clothing layers with seams, folds, pockets, straps, wear, and color blocking where appropriate.
- 2K texture set preferred for the hero character; use a well-authored 1K set if memory testing requires it.
- Neutral/rest pose documented; no unapplied transforms or broken weights.
- Target budget: roughly 20k–45k triangles for the hero character, subject to mobile profiling; provide a lower-detail LOD if needed.
- Include a simple collision capsule specification separately; do not use the render mesh as the player collider.

### Rig and animation contract
- Humanoid skeleton suitable for retargeting.
- Animation clips exported as named glTF animation groups: Idle, Walk, Run, Jump, Land, Interact.
- Locomotion clips should be in-place; movement is driven by the game controller.
- Root/bone naming and retargeting notes must be documented.
- Avoid foot sliding, knee popping, shoulder collapse, and abrupt loop seams.
- Validate each clip in Blender and in Babylon.js.

### Spawn and camera
- Character faces the intended forward axis at rest.
- Feet sit on the ground plane at origin.
- Provide a recommended third-person camera target height and follow distance in the handoff notes.

## Asset B — First city block environment

### Composition
Build one compact but convincing abandoned American city block that can support a short exploration loop. It should have a clear street, sidewalks, at least one accessible building frontage, varied building silhouettes, street furniture, debris, vegetation reclaiming the edges, and strong visual landmarks.

### Required authored content
- At least 3 visually distinct building facades or building modules, with coherent architectural language.
- Street and sidewalk kit with curbs, drains, cracks, potholes, patches, and believable transitions.
- Ground-level storytelling: abandoned vehicles or vehicle remnants, bins, barriers, signage, broken street furniture, scattered debris, weeds, and selectively placed rubble.
- At least one recognizable focal landmark visible from the player spawn.
- Carefully composed lighting, material roughness variation, decals, and color variation; avoid repetitive tiling.
- Use modular construction where it improves reuse, but avoid obvious repeated patterns.
- No untextured primitive placeholder buildings in the final handoff.

### Scene markers and collision
- Add an empty transform node named exactly player_spawn.
- Add static collision meshes named with the col_ prefix, or tag them with metadata role collision.
- Collision meshes must be simplified, watertight where practical, and hidden from render.
- Keep decorative clutter out of the collision layer unless it must physically block the player.
- Add optional named navigation landmarks for later objective placement.

### Performance targets
- Author LODs for large buildings and major props where useful.
- Use atlases/trim sheets and shared materials where appropriate.
- Bake ambient occlusion where it improves quality without excessive runtime cost.
- Avoid excessive transparent materials and real-time lights.
- Provide texture dimensions, estimated triangle count, material count, and file size in the handoff notes.
- Initial target: environment GLB under approximately 25 MB and hero character GLB under approximately 12 MB before further optimization; these are targets to profile, not reasons to visibly degrade quality.

## Required review package

Deliver:
1. player-survivor.blend
2. player-survivor.glb
3. fallen-city-block.blend
4. fallen-city-block.glb
5. A contact sheet with front/side/back character views and environment overview/detail views.
6. A short animation preview showing idle, walk, run, jump, land, and interact.
7. A handoff README with scale, axes, node names, animation names, texture inventory, license provenance, and known limitations.

## Acceptance checklist

- [ ] Character is visually finished and has a distinctive silhouette and face.
- [ ] Skinning deforms cleanly in all required animation clips.
- [ ] Animation names match the runtime contract exactly.
- [ ] City block reads as a coherent, authored environment at player height.
- [ ] Spawn marker is named player_spawn.
- [ ] Collision meshes are correctly named/tagged and do not include decorative clutter.
- [ ] GLBs import in Babylon.js without missing textures or console errors.
- [ ] Mobile performance has been profiled on a representative Android device.
- [ ] Licenses and attribution requirements are recorded.
- [ ] Source Blender files are included.

## Quality gate

Do not merge this art milestone or deploy it to the live game until the character and environment pass the acceptance checklist, import into the Babylon.js vertical slice, and have been reviewed in a real browser on desktop and mobile. Missing assets must be reported as missing; do not silently replace them with primitives.