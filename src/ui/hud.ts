import { config } from "../sim/config";
import type { Match } from "../sim/types";

export function mountHud(): void {
  const top = document.querySelector("#top");
  const bar = document.querySelector("#bar");
  const panel = document.querySelector("#panel");
  if (!top || !bar || !panel) {
    throw new Error("Missing hud");
  }
  top.innerHTML = [
    "<span id=\"score\"></span>",
    "<span id=\"aim\"></span>",
    "<span id=\"curl\"></span>",
    "<span id=\"best\"></span>",
  ].join("");
  const texts = config.texts;
  bar.innerHTML = [
    `<button type="button" id="aim-l">${texts.aimLeft}</button>`,
    `<button type="button" id="aim-r">${texts.aimRight}</button>`,
    `<button type="button" id="curl-l">${texts.curlLeft}</button>`,
    `<button type="button" id="curl-r">${texts.curlRight}</button>`,
    `<button type="button" id="kick">${texts.kick}</button>`,
    `<button type="button" id="restart" class="alt">${texts.restart}</button>`,
  ].join("");
  panel.innerHTML = [
    `<h2>${texts.title}</h2>`,
    "<p id=\"result\"></p>",
    `<div class="row"><button type="button" id="again">${texts.again}</button></div>`,
  ].join("");
  const hint = document.querySelector("#hint");
  if (hint) {
    hint.textContent = texts.hint;
  }
}

export function paintHud(match: Match): void {
  const kicks = config.match.kicks;
  const kickNo = match.phase === "done" ? match.taken : match.taken + 1;
  setText("#score", `Kick ${kickNo}/${kicks}  Goals ${match.goals}`);
  setText("#aim", aimText(match.yaw));
  setText("#curl", curlText(match.curl));
  setText("#best", `Best ${match.best}`);
  const toast = document.querySelector("#toast");
  if (toast instanceof HTMLElement) {
    const show = match.noteLeft > 0 && match.note.length > 0;
    toast.hidden = !show;
    toast.textContent = show ? match.note : "";
    toast.classList.toggle("good", match.note === config.texts.goal);
  }
  const panel = document.querySelector("#panel");
  if (panel instanceof HTMLElement) {
    panel.hidden = match.phase !== "done";
  }
  setText("#result", `${match.goals} of ${kicks} goals. Best ${match.best}.`);
  const kickBtn = document.querySelector("#kick");
  if (kickBtn instanceof HTMLButtonElement) {
    kickBtn.disabled = match.phase !== "aim";
  }
}

function setText(selector: string, text: string): void {
  const node = document.querySelector(selector);
  if (node) {
    node.textContent = text;
  }
}

function aimText(yaw: number): string {
  const degrees = Math.round(yaw * (180 / Math.PI));
  if (degrees === 0) {
    return "Aim 0";
  }
  const side = degrees > 0 ? "R" : "L";
  return `Aim ${Math.abs(degrees)}° ${side}`;
}

function curlText(curl: number): string {
  const percent = Math.round(curl * 100);
  if (percent === 0) {
    return "Curl 0";
  }
  const side = percent > 0 ? "R" : "L";
  return `Curl ${Math.abs(percent)}% ${side}`;
}
