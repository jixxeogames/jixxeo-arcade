# Jixxeo: Fallen City 2

Browser-first third-person survival game for the Jixxeo website.

## Stack
- Babylon.js + TypeScript + Vite
- Babylon Physics V2 with Havok WASM
- glTF 2.0 / GLB runtime assets authored in Blender
- Cloudflare Worker delivery and existing Jixxeo D1 progression backend (integration is a later milestone)

## Development
```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Current status
This is the initial runtime foundation on the rebuild branch. It expects the production GLB assets listed in `public/assets/ASSET_PIPELINE.md`. It intentionally shows an explicit missing-assets message rather than silently displaying primitive placeholders. It is not yet a playable vertical slice and must not be deployed as the replacement game.

## Controls
- Desktop: WASD / arrow keys; Shift to run; mouse drag to orbit the third-person camera.
- Mobile: left virtual stick; Run and Use buttons; drag the camera area to orbit when camera touch handling is enabled.

## Release rule
Do not publish until the character, city block, animation groups, collisions, mobile controls and real-device performance pass the project QA gates.
