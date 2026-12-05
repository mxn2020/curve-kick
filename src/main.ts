import { nullAds } from "./ads/nullAds";
import { clampAim, stepMatch } from "./sim/match";
import { loadMatch, saveMatch } from "./sim/save";
import { bindInput } from "./ui/input";
import { mountHud, paintHud } from "./ui/hud";
import { makeWorld } from "./view/boot";
import { paint, resize } from "./view/paint";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const ads = nullAds();
const match = loadMatch();
clampAim(match);
const world = makeWorld(canvas);
mountHud();
const applyHold = bindInput(match, canvas);

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!document.hidden) {
    applyHold(dt);
    stepMatch(match, dt);
  }
  resize(world);
  paint(world, match);
  paintHud(match);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => resize(world));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    saveMatch(match);
  }
});
window.addEventListener("pagehide", () => saveMatch(match));

void ads.showMidgame("boot");
requestAnimationFrame(frame);
