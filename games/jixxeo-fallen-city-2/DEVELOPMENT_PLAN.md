# Jixxeo: Fallen City 2 — Professional Rebuild Plan

**Status:** Approved direction; implementation not yet started  
**Target:** Jixxeo website (mobile browsers and desktop browsers)  
**Visual target:** A polished, stylized-realistic open-city survival adventure with the readable proportions and approachable character design of a high-quality social sandbox game. This is an original visual identity, not a copy of Roblox or Brookhaven.

## 1. Product standard

The currently published Stage 1 prototype is a temporary playable placeholder. It does not satisfy the requested visual or production standard. The rebuild must use authored or properly licensed production assets. Primitive meshes may be used only for greyboxing and must not ship as final art.

## 2. Engine decision

### Recommended engine: Babylon.js

Babylon.js is the preferred browser engine for this project because it provides a more complete game-oriented toolkit than a low-level rendering-only approach: glTF asset loading, PBR materials, animation groups, cameras, collision support, post-processing, audio integration, and debugging/inspection tools.

**Core stack**
- TypeScript + Vite for modular development and production builds.
- Babylon.js for rendering, scene management, materials, cameras, animation and input.
- Babylon.js Physics V2 with Havok WASM for character/world collision and physics. Babylon's supported PhysicsCharacterController is the preferred controller; verify WebAssembly SIMD support on the iOS browser support matrix.
- glTF 2.0 / GLB as the runtime asset format.
- Blender as the DCC pipeline for modeling, UVs, rigging, animation cleanup, LODs and export.
- Cloudflare Worker for game/API delivery; Cloudflare D1 for player profiles, mission state and progression.
- Cloudflare R2 for larger game assets if the account has an appropriate bucket and Worker binding; verify availability before wiring it in.

Three.js remains a viable alternative, but Babylon.js is the stronger first choice for a game with this many built-in gameplay and rendering needs.

## 3. Visual direction

**Art direction:** Abandoned American city after a major evacuation; stylized-realistic rather than photorealistic. Strong silhouettes, rich material response, detailed street-level storytelling, readable navigation and warm/cool cinematic contrast.

**Scene goals**
- A compact, handcrafted city district as the first production zone.
- Distinct blocks: damaged downtown, residential street, gas station/convenience store, small park, service alley and a safehouse.
- Road markings, curbs, sidewalks, drainage, debris, signs, street furniture, parked/damaged vehicles and varied building facades.
- Layered skyline and distant scenery to create scale without rendering an unnecessarily huge world.
- Time-of-day lighting, baked/static environment lighting where practical, real-time key shadows on selected objects, fog and restrained particles.
- PBR materials with normal/roughness/metalness maps where appropriate; avoid excessive expensive screen-space effects on mobile.

## 4. Asset inventory and pipeline

### Required production assets
1. **Player character:** one complete humanoid GLB with clean topology, UVs, PBR textures, skeleton, idle/walk/run/jump/land animations and a clear silhouette.
2. **Animation set:** movement blend set, turns, interaction/search, pickup, hit/reaction and death/knockdown only if gameplay needs it.
3. **Environment kit:** modular building shells, doors/windows, storefronts, roof pieces, stairs, fences, walls, road/sidewalk pieces and interior modules.
4. **Street props:** vehicles, bins, streetlights, traffic signs, benches, mailboxes, barriers, utility boxes, rubble and vegetation.
5. **Gameplay props:** supply crates, searchable containers, mission markers, doors, safehouse objects and collectible items.
6. **Materials:** asphalt, concrete, brick, painted metal, glass, wood, foliage, dirt, damaged plaster and decals.
7. **Audio:** city wind, distant ambience, footsteps by surface, doors, pickups, UI, object interactions and mission stingers.
8. **UI art:** title treatment, icons, map markers, inventory item art and menu backgrounds.

### Approved sourcing policy
- Prefer custom Blender assets for hero content and recognizable locations.
- Use only assets with documented commercial-use rights. Record source, author, license and attribution requirements in an asset manifest.
- Potential libraries: Poly Haven and ambientCG for CC0 environment materials; licensed character/animation packs or custom rigs for characters; Mixamo only after reviewing the applicable terms and testing retargeting quality.
- No unlicensed ripped Roblox/Brookhaven assets, game files, characters, logos or textures.

### Runtime optimization
- GLB with meshopt compression; KTX2/Basis textures where supported.
- LODs for buildings, props and vegetation; instancing for repeated street props.
- Texture atlases/material consolidation for modular kits.
- Lazy-load district chunks and interiors; unload distant content.
- Mobile texture tiers and capped shadow-map resolution.

## 5. Game architecture

Suggested project layout:

```text
games/jixxeo-fallen-city-2/
  src/
    app/              # boot, lifecycle, scene routing
    core/             # config, event bus, save interfaces
    world/            # districts, streaming, lighting, weather
    player/           # controller, camera, animation state machine
    physics/          # Rapier setup, colliders, queries
    gameplay/         # missions, inventory, interaction, rewards
    ui/               # menus, HUD, pause, settings, game over
    audio/            # mixer, ambience, spatial sound
    persistence/      # save/load client service
    assets/           # asset manifest and loading rules
  public/assets/
    characters/
    animations/
    environments/
    props/
    materials/
    audio/
    ui/
  tests/
  docs/
  package.json
  vite.config.ts
  tsconfig.json
```

**Runtime systems**
- Game bootstrap and scene lifecycle.
- Third-person follow camera with collision-aware boom, touch orbit and aim/look sensitivity.
- Character controller with ground checks, slope handling, jump buffering, acceleration/deceleration and animation state machine.
- Interaction system with contextual prompts and raycast/overlap checks.
- Mission state machine and objective tracker.
- Inventory, collectibles, rewards and unlock progression.
- Save/load with versioned save schema and server-side validation.
- Audio mixer with master/music/SFX/ambience sliders.
- Pause/settings/game-over/victory screens.
- Input abstraction shared by keyboard/gamepad and mobile touch controls.

## 6. Mobile and desktop performance targets

- Responsive browser canvas; landscape-first gameplay with a clear rotate-device prompt where needed.
- Mobile virtual stick, camera drag region and contextual action buttons; desktop keyboard/mouse and optional gamepad.
- Device capability tiers: low, balanced and high.
- Dynamic resolution scaling and conservative post-processing on mobile.
- Target 30 FPS minimum on supported mid-range phones; 60 FPS target on capable desktop and high-end mobile. Actual supported-device matrix must be measured, not assumed.
- Graceful WebGL context-loss handling, asset loading progress and recovery.
- No mandatory large download before the menu; stream the playable district after the user presses Play.

## 7. Cloudflare integration

- Preserve the existing Jixxeo Arcade Worker routes and published game record.
- Keep the existing live Stage 1 HTML available as a rollback backup until the rebuilt version passes QA.
- Serve versioned static assets from R2 or an equivalent CDN path; do not embed the entire game and all assets into one HTML file.
- Use Worker API endpoints for authenticated saves and progression; validate every submitted reward/mission state server-side.
- Use D1 for player save metadata, mission completion, inventory and versioned save records.
- Verify current Worker bindings, D1 schema and any R2 bucket before changing production configuration.
- Deploy the rebuilt game to a staging route first; switch the published game URL only after release checks pass.

## 8. Production milestones

### Milestone 0 — Preproduction and technical validation
- Inspect current Worker routes, D1 schema and asset storage.
- Create a clean game source directory and build pipeline.
- Validate Babylon.js, Rapier, GLB loading, mobile input and asset streaming in a small technical scene.
- Lock the art style guide and asset licensing manifest.

### Milestone 1 — Visual vertical slice
- One production-quality player character and animation set.
- One polished street block with finished materials, props, lighting and atmosphere.
- Third-person camera, movement, collision and mobile controls.
- Performance profiling on representative Android and iOS browsers.

### Milestone 2 — Playable survival loop
- Searchable supply containers, inventory, objectives, rewards and one complete mission.
- Audio feedback, HUD, pause/settings and save/load.
- Safehouse and at least one interior.

### Milestone 3 — District production
- Expand the handcrafted city district with distinct landmarks, interiors, environmental storytelling and mission locations.
- Add weather/time-of-day variants only after baseline performance is stable.

### Milestone 4 — Release candidate
- QA checklist, browser/device matrix, accessibility/readability checks, security checks on save endpoints, performance profiling and rollback rehearsal.
- Publish only when all release gates pass.

## 9. Quality gates (release blockers)

- No placeholder player character or primitive-only final environment.
- All shipped models, textures, animations and audio have documented source/license.
- Character movement, collisions, camera and touch controls pass real-device tests.
- Menus, settings, missions, rewards, save/load and pause/resume work.
- No critical console errors, broken asset requests or unhandled loading failures.
- Performance and memory use measured on representative phones and desktop browsers.
- Production URL is tested in a real browser before being marked released.

## 10. Known dependencies and risks

- A browser game can be visually impressive, but it will not automatically match a native AAA console/PC title; asset quality, scope and mobile GPU budgets must be managed deliberately.
- Blender and external asset packs are required for production-quality models and animation; they are not installed or magically available through the browser runtime.
- Cloudflare R2 availability/bindings, D1 schema and authentication details must be verified before backend implementation.
- A live browser/device QA pass is mandatory; syntax checks alone are not a release test.

**Acceptance principle:** Ship a smaller, polished vertical slice first. Do not expand the map or declare completion until the player, street block, controls and frame-time performance meet the quality gates.
