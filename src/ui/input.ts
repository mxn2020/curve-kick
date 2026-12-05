import { config } from "../sim/config";
import { clampAim, kick, restart } from "../sim/match";
import { saveMatch } from "../sim/save";
import type { Match } from "../sim/types";

interface Hold {
  aimL: boolean;
  aimR: boolean;
  curlL: boolean;
  curlR: boolean;
}

export function bindInput(match: Match, canvas: HTMLCanvasElement): (dt: number) => void {
  const hold: Hold = { aimL: false, aimR: false, curlL: false, curlR: false };
  window.addEventListener("keydown", (ev) => onKey(ev, match, hold, true));
  window.addEventListener("keyup", (ev) => onKey(ev, match, hold, false));
  window.addEventListener("blur", () => clearHold(hold));
  bindDrag(match, canvas);
  holdButton("#aim-l", match, hold, "aimL");
  holdButton("#aim-r", match, hold, "aimR");
  holdButton("#curl-l", match, hold, "curlL");
  holdButton("#curl-r", match, hold, "curlR");
  const kickBtn = document.querySelector("#kick");
  if (kickBtn instanceof HTMLButtonElement) {
    kickBtn.addEventListener("click", () => kick(match));
  }
  const restartBtn = document.querySelector("#restart");
  if (restartBtn instanceof HTMLButtonElement) {
    restartBtn.addEventListener("click", () => restart(match));
  }
  const again = document.querySelector("#again");
  if (again instanceof HTMLButtonElement) {
    again.addEventListener("click", () => restart(match));
  }
  return (dt: number) => applyHold(match, hold, dt);
}

function applyHold(match: Match, hold: Hold, dt: number): void {
  if (match.phase !== "aim") {
    return;
  }
  const aim = (hold.aimR ? 1 : 0) - (hold.aimL ? 1 : 0);
  const curl = (hold.curlR ? 1 : 0) - (hold.curlL ? 1 : 0);
  if (aim === 0 && curl === 0) {
    return;
  }
  match.yaw += aim * config.match.yawRate * dt;
  match.curl += curl * config.match.curlRate * dt;
  clampAim(match);
}

function clearHold(hold: Hold): void {
  hold.aimL = false;
  hold.aimR = false;
  hold.curlL = false;
  hold.curlR = false;
}

function onKey(ev: KeyboardEvent, match: Match, hold: Hold, down: boolean): void {
  if (ev.code === "ArrowLeft" || ev.code === "KeyA") {
    hold.aimL = down;
    ev.preventDefault();
    if (!down) {
      saveMatch(match);
    }
    return;
  }
  if (ev.code === "ArrowRight" || ev.code === "KeyD") {
    hold.aimR = down;
    ev.preventDefault();
    if (!down) {
      saveMatch(match);
    }
    return;
  }
  if (ev.code === "ArrowUp" || ev.code === "KeyW") {
    hold.curlL = down;
    ev.preventDefault();
    if (!down) {
      saveMatch(match);
    }
    return;
  }
  if (ev.code === "ArrowDown" || ev.code === "KeyS") {
    hold.curlR = down;
    ev.preventDefault();
    if (!down) {
      saveMatch(match);
    }
    return;
  }
  if (!down) {
    saveMatch(match);
    return;
  }
  if (ev.repeat) {
    return;
  }
  if (ev.code === "Space") {
    ev.preventDefault();
    if (match.phase === "done") {
      restart(match);
      return;
    }
    kick(match);
    return;
  }
  if (ev.code === "KeyR") {
    ev.preventDefault();
    restart(match);
  }
}

function holdButton(id: string, match: Match, hold: Hold, key: keyof Hold): void {
  const button = document.querySelector(id);
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }
  button.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    hold[key] = true;
    button.setPointerCapture(ev.pointerId);
  });
  const release = () => {
    hold[key] = false;
    saveMatch(match);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
}

function bindDrag(match: Match, canvas: HTMLCanvasElement): void {
  let active = false;
  let id = -1;
  let x0 = 0;
  let y0 = 0;
  let yaw0 = 0;
  let curl0 = 0;
  let moved = 0;
  canvas.addEventListener("pointerdown", (ev) => {
    if (match.phase !== "aim") {
      return;
    }
    active = true;
    id = ev.pointerId;
    x0 = ev.clientX;
    y0 = ev.clientY;
    yaw0 = match.yaw;
    curl0 = match.curl;
    moved = 0;
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!active || ev.pointerId !== id || match.phase !== "aim") {
      return;
    }
    const dx = ev.clientX - x0;
    const dy = ev.clientY - y0;
    moved = Math.hypot(dx, dy);
    match.yaw = yaw0 + dx * config.match.dragYaw;
    match.curl = curl0 + dy * config.match.dragCurl;
    clampAim(match);
  });
  const end = (ev: PointerEvent) => {
    if (!active || ev.pointerId !== id) {
      return;
    }
    active = false;
    if (moved > 28 && match.phase === "aim") {
      kick(match);
      return;
    }
    saveMatch(match);
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}
