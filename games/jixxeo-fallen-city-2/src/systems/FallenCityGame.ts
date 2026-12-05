import {
  Engine,
  Scene,
  Vector3,
  Color4,
  Color3,
  HavokPlugin,
  PhysicsCharacterController,
  CharacterSupportedState,
  FollowCamera,
  SceneLoader,
  Mesh,
  AnimationGroup,
  PhysicsAggregate,
  PhysicsShapeType,
  HemisphericLight,
  DirectionalLight,
  ShadowGenerator,
} from "@babylonjs/core";
import HavokPhysics from "@babylonjs/havok";
import "@babylonjs/loaders/glTF";
import { InputController } from "./InputController";
import { GameUI } from "./GameUI";

const ASSETS = {
  environmentRoot: "/assets/environment/",
  characterRoot: "/assets/characters/",
};

type AnimSet = { idle?: AnimationGroup; walk?: AnimationGroup; run?: AnimationGroup; jump?: AnimationGroup };

export class FallenCityGame {
  private readonly engine: Engine;
  private readonly scene: Scene;
  private readonly ui = new GameUI();
  private readonly input = new InputController();
  private camera?: FollowCamera;
  private playerRoot?: Mesh;
  private characterController?: PhysicsCharacterController;
  private animations: AnimSet = {};
  private activeAnimation?: AnimationGroup;
  private disposed = false;
  private pageHidden = document.hidden;
  private readonly gravity = new Vector3(0, -18, 0);
  private yaw = 0;
  private spawnPosition = Vector3.Zero();
  private lastFrame = performance.now();

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.engine = new Engine(canvas, true, {
      preserveDrawingBuffer: false,
      stencil: true,
      adaptToDeviceRatio: true,
      powerPreference: "high-performance",
    });
    this.engine.setHardwareScalingLevel(Math.min(1.5, Math.max(1, window.devicePixelRatio / 1.5)));
    this.scene = new Scene(this.engine);
    this.scene.clearColor = new Color4(0.035, 0.055, 0.075, 1);
    this.scene.collisionsEnabled = true;
    this.scene.skipPointerMovePicking = true;
    // Track visibility from construction so a tab hidden during asset loading
    // never starts an unnecessary render loop when loading completes.
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  async start(): Promise<void> {
    this.ui.setLoading("Initializing rendering and physics…", 8);
    try {
      const havokInstance = await HavokPhysics();
      if (this.disposed) return;
      const havok = new HavokPlugin(true, havokInstance);
      this.scene.enablePhysics(this.gravity, havok);
      this.configureLighting();
      this.ui.setLoading("Loading the handcrafted city district…", 24);
      await this.loadEnvironment();
      this.ui.setLoading("Loading the player character and animations…", 68);
      await this.loadCharacter();
      this.configureCamera();
      this.input.attach(this.canvas);
      this.ui.bind({
        onPause: () => this.pause(),
        onResume: () => this.resume(),
        onRestart: () => window.location.reload(),
        onRunStart: () => this.input.setRun(true),
        onRunEnd: () => this.input.setRun(false),
        onInteract: () => this.tryInteract(),
        onJump: () => this.input.queueJump(),
      });
      this.ui.showGame(isTouchDevice());
      if (!this.pageHidden) this.engine.runRenderLoop(this.tick);
      window.addEventListener("resize", this.resize);
      this.ui.setLoading("District ready.", 100);
      this.ui.hideLoading();
    } catch (error) {
      console.error("[Fallen City 2] Startup failed", error);
      this.ui.showAssetError(error instanceof Error ? error.message : "Unknown startup error.");
    }
  }

  private configureLighting(): void {
    const hemi = new HemisphericLight("city-fill", new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 0.72;
    hemi.diffuse = new Color3(0.72, 0.79, 0.9);
    hemi.groundColor = new Color3(0.18, 0.2, 0.24);

    const sun = new DirectionalLight("late-afternoon-sun", new Vector3(-0.42, -1, 0.28), this.scene);
    sun.position = new Vector3(30, 55, -24);
    sun.intensity = 2.15;
    sun.diffuse = new Color3(1, 0.78, 0.58);

    const shadows = new ShadowGenerator(2048, sun);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 16;
    shadows.setDarkness(0.32);
    this.scene.metadata = { ...(this.scene.metadata ?? {}), shadowGenerator: shadows };
    this.scene.fogMode = Scene.FOGMODE_EXP2;
    this.scene.fogDensity = 0.0028;
    this.scene.fogColor = new Color3(0.29, 0.34, 0.39);
    this.scene.imageProcessingConfiguration.toneMappingEnabled = true;
    this.scene.imageProcessingConfiguration.exposure = 1.05;
    this.scene.imageProcessingConfiguration.contrast = 1.18;
  }

  private async loadEnvironment(): Promise<void> {
    const result = await SceneLoader.ImportMeshAsync("", ASSETS.environmentRoot, "fallen-city-block.glb", this.scene);
    if (!result.meshes.length) throw new Error("The city district GLB loaded without any meshes.");
    const spawn = result.transformNodes.find(node => node.name.toLowerCase() === "player_spawn");
    if (!spawn) throw new Error("The city GLB is missing the required player_spawn marker. Add an Empty named player_spawn at the intended spawn location in Blender.");
    this.spawnPosition.copyFrom(spawn.getAbsolutePosition());
    let colliderCount = 0;
    for (const mesh of result.meshes) {
      if (!(mesh instanceof Mesh) || mesh.name === "__root__") continue;
      mesh.isPickable = true;
      const role = mesh.metadata?.role ?? mesh.metadata?.collision;
      if (role === "collision" || mesh.name.toLowerCase().startsWith("col_")) {
        mesh.isVisible = false;
        mesh.isPickable = false;
        new PhysicsAggregate(mesh, PhysicsShapeType.MESH, { mass: 0, restitution: 0, friction: 0.85 }, this.scene);
        colliderCount++;
      }
      const shadowGenerator = this.scene.metadata?.shadowGenerator as ShadowGenerator | undefined;
      if (mesh.name.toLowerCase().includes("building") || mesh.name.toLowerCase().includes("prop")) {
        shadowGenerator?.addShadowCaster(mesh, true);
      }
    }
    if (colliderCount === 0) {
      throw new Error("The environment asset is missing collision meshes. Add static collision meshes named col_* or metadata role=collision in Blender.");
    }
  }

  private async loadCharacter(): Promise<void> {
    const result = await SceneLoader.ImportMeshAsync("", ASSETS.characterRoot, "player-survivor.glb", this.scene);
    const root = result.meshes.find(mesh => mesh.name === "__root__") ?? result.meshes[0];
    if (!root) throw new Error("The player GLB contains no root mesh.");
    this.playerRoot = new Mesh("player-motion-root", this.scene);
    root.parent = this.playerRoot;
    this.playerRoot.position.copyFrom(this.spawnPosition);
    this.playerRoot.rotationQuaternion = null;
    this.animations = this.mapAnimations(result.animationGroups);
    if (!this.animations.idle || !this.animations.walk || !this.animations.run) {
      throw new Error("Player GLB must include animation groups named Idle, Walk and Run.");
    }
    this.animations.idle.start(true, 1, this.animations.idle.from, this.animations.idle.to, false);
    this.activeAnimation = this.animations.idle;
    this.characterController = new PhysicsCharacterController(
      this.spawnPosition.add(new Vector3(0, 0.9, 0)),
      { capsuleHeight: 1.8, capsuleRadius: 0.38 },
      this.scene,
    );
  }

  private mapAnimations(groups: AnimationGroup[]): AnimSet {
    const find = (name: string) => groups.find(group => group.name.toLowerCase() === name.toLowerCase());
    return { idle: find("Idle"), walk: find("Walk"), run: find("Run"), jump: find("Jump") };
  }

  private configureCamera(): void {
    if (!this.playerRoot) return;
    this.camera = new FollowCamera("third-person-camera", new Vector3(0, 3.2, -7), this.scene);
    this.camera.lockedTarget = this.playerRoot;
    this.camera.radius = 7.2;
    this.camera.heightOffset = 2.6;
    this.camera.rotationOffset = 180;
    this.camera.cameraAcceleration = 0.045;
    this.camera.maxCameraSpeed = 18;
    this.camera.lowerRadiusLimit = 4.4;
    this.camera.upperRadiusLimit = 9.5;
    this.camera.attachControl();
    this.scene.activeCamera = this.camera;
  }

  private tick = (): void => {
    if (this.disposed || this.scene.isDisposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastFrame) / 1000, 1 / 30);
    this.lastFrame = now;
    if (!this.ui.isPaused() && this.characterController && this.playerRoot) this.updatePlayer(dt);
    this.scene.render();
  };

  private updatePlayer(dt: number): void {
    const controller = this.characterController!;
    const input = this.input.read();
    const forward = this.camera?.getForwardRay().direction ?? new Vector3(0, 0, 1);
    const forwardFlat = new Vector3(forward.x, 0, forward.z).normalize();
    const rightFlat = new Vector3(forwardFlat.z, 0, -forwardFlat.x);
    const desired = forwardFlat.scale(input.y).add(rightFlat.scale(input.x));
    if (desired.lengthSquared() > 1) desired.normalize();
    const speed = input.run ? 6.2 : 3.5;
    const desiredVelocity = desired.scale(speed);
    const support = controller.checkSupport(dt, this.gravity);
    const currentVelocity = controller.getVelocity();
    const nextVelocity = controller.calculateMovement(
      dt, forwardFlat, support.averageSurfaceNormal, currentVelocity,
      support.averageSurfaceVelocity, desiredVelocity, Vector3.Up(),
    );
    if (input.jumpPressed && support.supportedState === CharacterSupportedState.SUPPORTED) {
      nextVelocity.y = 7.2;
    }
    controller.setVelocity(nextVelocity);
    controller.integrate(dt, support, this.gravity);
    const position = controller.getPosition();
    this.playerRoot!.position.copyFrom(position).y -= 0.9;

    if (desired.lengthSquared() > 0.002) {
      this.yaw = Math.atan2(desired.x, desired.z);
      this.playerRoot!.rotation.y = this.yaw;
    }
    const airborne = support.supportedState !== CharacterSupportedState.SUPPORTED || nextVelocity.y > 0.5;
    const animation = airborne && this.animations.jump
      ? "jump"
      : input.run && desired.lengthSquared() > 0.002 ? "run"
      : desired.lengthSquared() > 0.002 ? "walk" : "idle";
    this.updateAnimation(animation);
  }

  private updateAnimation(name: keyof AnimSet): void {
    const next = this.animations[name];
    if (!next || next === this.activeAnimation) return;
    this.activeAnimation?.stop();
    next.start(name !== "jump", name === "run" ? 1.12 : 1, next.from, next.to, false);
    this.activeAnimation = next;
  }

  private tryInteract(): void {
    // Interaction targets are enabled when the first production prop set is integrated.
    this.ui.toast("No nearby interaction");
  }

  private pause(): void {
    this.input.reset();
    this.engine.stopRenderLoop(this.tick);
    this.ui.showPause();
  }
  private resume(): void {
    this.lastFrame = performance.now();
    this.ui.hidePause();
    if (!this.pageHidden) this.engine.runRenderLoop(this.tick);
  }
  private resize = (): void => this.engine.resize();

  private onVisibilityChange = (): void => {
    this.pageHidden = document.hidden;
    if (this.pageHidden) {
      // Mobile browsers may throttle or suspend background tabs. Stop rendering
      // and clear held inputs so movement/run cannot remain stuck on return.
      this.engine.stopRenderLoop(this.tick);
      this.input.reset();
      return;
    }
    this.lastFrame = performance.now();
    if (!this.ui.isPaused()) this.engine.runRenderLoop(this.tick);
  };

  dispose(): void {
    this.disposed = true;
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.input.dispose();
    this.characterController?.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}

function isTouchDevice(): boolean {
  return matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
}