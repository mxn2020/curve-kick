import shell from "@geenius/shell";
import { nullAds } from "./ads/nullAds";
import { holdAudio } from "./audio/tones";
import { initI18n } from "./i18n/i18n.ts";
import { initAnalytics, track } from "./platform/analytics";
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

shell.init({ gameId: "curve-kick", version: "0.2.0" });
initI18n();
initAnalytics("0.2.0");
let paused = false;
const pause = (on: boolean): void => { paused = on; holdAudio(on); };
shell.onPause(() => pause(true));
shell.onResume(() => pause(false));
addEventListener("blur", () => pause(true));
addEventListener("focus", () => pause(false));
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
  if (!document.hidden && !paused) {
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

track("game_loaded");
shell.loading.done();
void ads.showMidgame("boot");
requestAnimationFrame(frame);
