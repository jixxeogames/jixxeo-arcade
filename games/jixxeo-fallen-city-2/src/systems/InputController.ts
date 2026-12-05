import { Vector2 } from "@babylonjs/core";

export interface PlayerInput { x: number; y: number; run: boolean; jumpPressed: boolean; }

export class InputController {
  private readonly keys = new Set<string>();
  private move = new Vector2(0, 0);
  private run = false;
  private jumpQueued = false;
  private pointerId: number | null = null;
  private stick?: HTMLElement;
  private knob?: HTMLElement;
  private readonly keyDown = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) event.preventDefault();
    if (key === " " && !event.repeat) this.jumpQueued = true;
    this.keys.add(key);
  };
  private readonly keyUp = (event: KeyboardEvent) => this.keys.delete(event.key.toLowerCase());
  // Reuse the full reset path on focus loss so a lost pointerup cannot leave
  // the mobile joystick's pointer capture stuck when the player returns.
  private readonly blur = () => this.reset();

  attach(canvas: HTMLCanvasElement): void {
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("blur", this.blur);
    this.stick = document.querySelector("#move-stick") ?? undefined;
    this.knob = document.querySelector("#stick-knob") ?? undefined;
    this.stick?.addEventListener("pointerdown", this.stopPointerBubble);
    this.stick?.addEventListener("pointermove", this.stopPointerBubble);
    this.stick?.addEventListener("pointerup", this.stopPointerBubble);
    this.stick?.addEventListener("pointercancel", this.stopPointerBubble);
    this.stick?.addEventListener("pointerdown", this.onStickDown);
    this.stick?.addEventListener("pointermove", this.onStickMove);
    this.stick?.addEventListener("pointerup", this.onStickUp);
    this.stick?.addEventListener("pointercancel", this.onStickUp);
    canvas.addEventListener("contextmenu", event => event.preventDefault());
  }

  read(): PlayerInput {
    const keyX = Number(this.keys.has("d") || this.keys.has("arrowright")) - Number(this.keys.has("a") || this.keys.has("arrowleft"));
    const keyY = Number(this.keys.has("w") || this.keys.has("arrowup")) - Number(this.keys.has("s") || this.keys.has("arrowdown"));
    const x = Math.abs(keyX) + Math.abs(this.move.x) > 0 ? keyX || this.move.x : 0;
    const y = Math.abs(keyY) + Math.abs(this.move.y) > 0 ? keyY || this.move.y : 0;
    const jumpPressed = this.jumpQueued;
    this.jumpQueued = false;
    return { x, y, run: this.run || this.keys.has("shift"), jumpPressed };
  }

  setRun(value: boolean): void { this.run = value; }
  queueJump(): void { this.jumpQueued = true; }

  reset(): void {
    if (this.pointerId !== null && this.stick?.hasPointerCapture(this.pointerId)) {
      this.stick.releasePointerCapture(this.pointerId);
    }
    this.keys.clear();
    this.move.set(0, 0);
    this.run = false;
    this.jumpQueued = false;
    this.pointerId = null;
    this.resetStick();
  }

  private stopPointerBubble = (event: PointerEvent): void => { event.stopPropagation(); };

  private onStickDown = (event: PointerEvent): void => {
    if (this.pointerId !== null) return;
    this.pointerId = event.pointerId;
    this.stick?.setPointerCapture(event.pointerId);
    this.updateStick(event);
  };
  private onStickMove = (event: PointerEvent): void => {
    if (event.pointerId === this.pointerId) this.updateStick(event);
  };
  private onStickUp = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.move.set(0, 0);
    this.resetStick();
  };
  private updateStick(event: PointerEvent): void {
    if (!this.stick) return;
    const rect = this.stick.getBoundingClientRect();
    const radius = rect.width * 0.34;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    this.move.set(dx * scale / radius, -dy * scale / radius);
    if (this.knob) this.knob.style.transform = `translate(${dx * scale}px,${dy * scale}px)`;
  }
  private resetStick(): void { if (this.knob) this.knob.style.transform = "translate(0,0)"; }
  dispose(): void {
    window.removeEventListener("keydown", this.keyDown);
    window.removeEventListener("keyup", this.keyUp);
    window.removeEventListener("blur", this.blur);
    this.stick?.removeEventListener("pointerdown", this.stopPointerBubble);
    this.stick?.removeEventListener("pointermove", this.stopPointerBubble);
    this.stick?.removeEventListener("pointerup", this.stopPointerBubble);
    this.stick?.removeEventListener("pointercancel", this.stopPointerBubble);
    this.stick?.removeEventListener("pointerdown", this.onStickDown);
    this.stick?.removeEventListener("pointermove", this.onStickMove);
    this.stick?.removeEventListener("pointerup", this.onStickUp);
    this.stick?.removeEventListener("pointercancel", this.onStickUp);
  }
}