# Required Production Assets

The game runtime intentionally refuses to substitute primitive placeholder characters or a primitive city for these assets.

## Required files

### Environment
- `environment/fallen-city-block.glb`
- A handcrafted city block with authored PBR materials and UVs.
- Include a Blender Empty exported as a glTF node named `player_spawn` at the character start position.\n- Include static collision meshes named `col_*` or tagged with glTF node extras/metadata `role: "collision"`.
- Separate render meshes from simplified collision meshes.
- Include a compact residential/commercial street, sidewalks, road markings, street props, a safehouse frontage, and at least one accessible interior.
- Target GLB with embedded textures. Prefer KTX2 for large texture sets after the pipeline is validated.

### Player
- `characters/player-survivor.glb`
- Full humanoid mesh, clean UVs, PBR textures, named skeleton and correct real-world scale (about 1.8 m tall).
- Animation groups used by the current runtime must be named exactly: `Idle`, `Walk`, `Run`; `Jump` is optional but recommended. The art handoff should also include `Land` and `Interact` for the next gameplay milestone.
- Apply transforms, export armature and mesh, include skinning, and verify root motion is disabled (movement is controller-driven).

## Blender export checklist
1. Apply object transforms and check normals.
2. Use consistent metre scale and Y-up glTF export.
3. Keep collision meshes hidden from render but exported as separate nodes with collision naming.
4. Pack/embed textures and use metallic-roughness PBR channels.
5. Export glTF 2.0 binary (.glb).
6. Test the exported GLB in a clean scene before committing.

## Licensing
Every external asset must have a record in `docs/ASSET_LICENSES.md` including source URL, creator, exact license, attribution requirements and modifications. Do not use ripped game assets or unlicensed character packs.
