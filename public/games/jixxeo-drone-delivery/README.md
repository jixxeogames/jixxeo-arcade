# Jixxeo Drone Delivery

A browser-based 3D open-world drone delivery game built with Three.js.

## Play
https://jixxeo-drone-delivery.jixxeoapp.workers.dev/

## Controls
- **W / Up:** fly forward
- **S / Down:** fly backward
- **A / Left, D / Right:** steer
- **Space:** rise
- **Shift:** descend
- **E:** pick up or deliver a package
- **Camera:** toggle chase and forward camera
- **Garage:** buy gameplay upgrades with earned in-game credits
- **Store:** buy optional cosmetic items or join monthly VIP

## Free-to-play and store
- Core game and delivery missions remain free.
- Optional cosmetics: Neon Skyline Skin ($1.99), Aurora Flight Trail ($2.99), Carbon Fiber Finish ($4.99), Pilot Style Bundle ($7.99).
- Jixxeo VIP: $4.99/month for VIP hangar access, a member badge and monthly cosmetic rewards.
- Optional developer support: $1, $3 or $5.
- Purchases do not increase speed, battery, payload, mission rewards or other gameplay power.
- PayPal checkout and capture verification run server-side through the shared `jixxeo-universe` Worker. PayPal credentials are never sent to the browser.
- Purchase records and cosmetic entitlements are stored in the central Jixxeo D1 database. The current prototype associates purchases with a locally saved player profile on that browser/device.

## Prototype systems
- Procedurally assembled city blocks, roads, river, bridges, parks and trees
- Third-person and forward flight cameras
- Drone movement with momentum, banking, altitude limits and battery drain
- Parcel pickup and delivery contract
- Credits, XP, delivery counter and local-device save
- Charging pad and upgrade garage
- Cosmetic store, optional VIP subscription and server-verified PayPal purchases

This is a single-player prototype. Multiplayer, cloud-saved player profiles, additional missions, richer assets and persistent company simulation are planned for later iterations.
