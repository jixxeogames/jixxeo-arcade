type UIHooks = {
  onPause: () => void; onResume: () => void; onRestart: () => void;
  onRunStart: () => void; onRunEnd: () => void; onInteract: () => void; onJump: () => void;
};

export class GameUI {
  private paused = false;
  private readonly loading = el("#loading");
  private readonly loadingMessage = el("#loading-message");
  private readonly progress = el("#progress-bar");
  private readonly errorPanel = el("#asset-error");
  private readonly errorMessage = el("#asset-error-message");
  private readonly hud = el("#hud");
  private readonly pausePanel = el("#pause-menu");
  private readonly mobile = el("#mobile-controls");

  setLoading(message: string, percent: number): void {
    this.loadingMessage.textContent = message;
    this.progress.style.width = `${Math.max(0, Math.min(100, percent))}%`;
  }
  hideLoading(): void { this.loading.classList.add("hidden"); }
  showAssetError(message: string): void {
    this.loading.classList.add("hidden");
    this.errorMessage.textContent = message;
    this.errorPanel.classList.remove("hidden");
  }
  showGame(isMobile: boolean): void {
    this.hud.classList.remove("hidden");
    if (isMobile) this.mobile.classList.remove("hidden");
  }
  bind(hooks: UIHooks): void {
    el("#pause-button").addEventListener("click", hooks.onPause);
    el("#resume-button").addEventListener("click", hooks.onResume);
    el("#restart-button").addEventListener("click", hooks.onRestart);
    const run = el("#run-button");
    for (const control of [run, el("#jump-button"), el("#interact-button")]) {
      control.addEventListener("pointerdown", stopPointerBubble);
      control.addEventListener("pointerup", stopPointerBubble);
      control.addEventListener("pointercancel", stopPointerBubble);
    }
    run.addEventListener("pointerdown", hooks.onRunStart);
    run.addEventListener("pointerup", hooks.onRunEnd);
    run.addEventListener("pointercancel", hooks.onRunEnd);
    run.addEventListener("pointerleave", hooks.onRunEnd);
    el("#interact-button").addEventListener("click", hooks.onInteract);
    el("#jump-button").addEventListener("click", hooks.onJump);
  }
  showPause(): void { this.paused = true; this.pausePanel.classList.remove("hidden"); }
  hidePause(): void { this.paused = false; this.pausePanel.classList.add("hidden"); }
  isPaused(): boolean { return this.paused; }
  toast(message: string): void {
    const objective = el("#objective");
    objective.textContent = message.toUpperCase();
    window.setTimeout(() => { objective.textContent = "OBJECTIVE · Explore the district"; }, 1800);
  }
}

function stopPointerBubble(event: PointerEvent): void { event.stopPropagation(); }

function el(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Required UI element not found: ${selector}`);
  return element;
}