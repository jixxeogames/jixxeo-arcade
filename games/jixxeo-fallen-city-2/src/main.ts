import "./styles.css";
import { FallenCityGame } from "./systems/FallenCityGame";

const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas");
if (!canvas) throw new Error("Game canvas is missing.");

const game = new FallenCityGame(canvas);
void game.start();

window.addEventListener("pagehide", () => game.dispose(), { once: true });
