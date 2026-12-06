import { config } from "../sim/config";
import { isMuted, setMuted, sfx } from "../audio/tones";
import { t } from "../i18n/i18n.ts";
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
    `<button type="button" id="mute" class="alt"></button>`,
  ].join("");
  panel.innerHTML = [
    `<h2>${texts.title}</h2>`,
    "<p id=\"result\"></p>",
    `<div class="row"><button type="button" id="again">${texts.again}</button></div>`,
  ].join("");
  const mute = document.querySelector("#mute");
  if (mute instanceof HTMLButtonElement) {
    const paint = (): void => { mute.textContent = isMuted() ? texts.soundOff! : texts.soundOn!; };
    mute.addEventListener("click", () => { setMuted(!isMuted()); paint(); sfx.click(); });
    paint();
  }
  const card = document.createElement("div");
  card.id = "card";
  card.innerHTML = `<h2>${texts.title}</h2><ol><li>${texts.how1}</li><li>${texts.how2}</li><li>${texts.how3}</li></ol><button type="button" id="start">${texts.start}</button>`;
  document.body.append(card);
  card.querySelector("#start")?.addEventListener("click", () => { card.hidden = true; sfx.click(); setTimeout(() => { const hh = document.querySelector("#hint"); if (hh instanceof HTMLElement) hh.hidden = true; }, 5000); });
  const hint = document.querySelector("#hint");
  if (hint) {
    hint.textContent = texts.hint;
  }
}

export function paintHud(match: Match): void {
  const kicks = config.match.kicks;
  const kickNo = match.phase === "done" ? match.taken : match.taken + 1;
  setText("#score", t("ui.score", { k: kickNo, n: kicks, g: match.goals }));
  setText("#aim", aimText(match.yaw));
  setText("#curl", curlText(match.curl));
  setText("#best", t("ui.best", { b: match.best }));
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
  setText("#result", `${match.goals >= config.match.goalsToWin ? config.texts.win : config.texts.lose} ${t("ui.result", { g: match.goals, n: kicks, b: match.best })}`);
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
    return t("ui.aim0");
  }
  return t("ui.aim", { d: Math.abs(degrees), s: t(degrees > 0 ? "ui.R" : "ui.L") });
}

function curlText(curl: number): string {
  const percent = Math.round(curl * 100);
  if (percent === 0) {
    return t("ui.curl0");
  }
  return t("ui.curl", { p: Math.abs(percent), s: t(percent > 0 ? "ui.R" : "ui.L") });
}
