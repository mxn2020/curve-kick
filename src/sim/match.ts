import { integrate, launchShot } from "./arc";
import { config } from "./config";
import { saveMatch } from "./save";
import { sfx } from "../audio/tones";
import type { Match, Point, Shot } from "./types";

export function clampAim(match: Match): void {
  const limit = config.match.maxYaw;
  if (match.yaw > limit) {
    match.yaw = limit;
  }
  if (match.yaw < -limit) {
    match.yaw = -limit;
  }
  if (match.curl > 1) {
    match.curl = 1;
  }
  if (match.curl < -1) {
    match.curl = -1;
  }
}

export function kick(match: Match): void {
  if (match.phase !== "aim") {
    return;
  }
  clampAim(match);
  sfx.kick();
  match.shot = launchShot(match.yaw, match.curl);
  const k = config.match.keeper;
  const line = (config.match.ballZ - config.match.goalZ) * Math.tan(match.yaw);
  match.shot.keeperTarget = Math.max(-config.match.goalHalf, Math.min(config.match.goalHalf, line));
  match.shot.keeperSpeed = k.speed0 + k.speedStep * match.taken;
  match.phase = "fly";
  match.note = "";
  match.noteLeft = 0;
  saveMatch(match);
}

export function restart(match: Match): void {
  match.phase = "aim";
  match.yaw = 0;
  match.curl = 0;
  match.goals = 0;
  match.taken = 0;
  match.note = config.texts.ready;
  match.noteLeft = 1.4;
  match.shot = null;
  match.keeperX = homeX(0);
  saveMatch(match);
}

export const homeX = (taken: number): number => config.match.keeper.homes[taken % config.match.keeper.homes.length] ?? 0;

export function stepMatch(match: Match, dt: number): void {
  if (match.noteLeft > 0) {
    match.noteLeft -= dt;
  }
  if (match.phase === "aim") {
    const home = homeX(match.taken);
    const d = home - match.keeperX;
    match.keeperX += Math.sign(d) * Math.min(Math.abs(d), 3 * dt);
  }
  if (match.phase !== "fly" || !match.shot) {
    return;
  }
  const shot = match.shot;
  if (!shot.done && shot.age > config.match.keeper.delay) {
    const d = shot.keeperTarget - match.keeperX;
    match.keeperX += Math.sign(d) * Math.min(Math.abs(d), shot.keeperSpeed * dt);
  }
  if (shot.done) {
    shot.linger += dt;
    if (shot.linger >= 0.55) {
      finish(match, shot);
    }
    return;
  }
  shot.age += dt;
  integrate(shot, dt, (prev) => {
    if (!shot.scored) {
      markCross(shot, prev, match.keeperX);
    }
  });
  if (shot.saved && !shot.done) {
    stopShot(shot);
  }
  const tucked = shot.scored && shot.z < config.match.goalZ - config.match.netDepth;
  const expired = shot.age > config.match.maxFlight;
  if (tucked || leftPitch(shot) || resting(shot) || expired) {
    stopShot(shot);
  }
}

function markCross(shot: Shot, prev: Point, keeperX: number): void {
  const dz = shot.z - prev.z;
  const t = dz === 0 ? 1 : (config.match.goalZ - prev.z) / dz;
  const x = prev.x + (shot.x - prev.x) * t;
  const y = prev.y + (shot.y - prev.y) * t;
  const tune = config.match;
  const insideX = Math.abs(x) <= tune.goalHalf - tune.ballRadius;
  const under = y <= tune.goalHeight - tune.ballRadius * 0.2;
  const above = y >= tune.ballRadius * 0.5;
  shot.scored = insideX && under && above;
  if (shot.scored && y <= tune.keeper.height && Math.abs(x - keeperX) <= tune.keeper.half + tune.ballRadius) {
    shot.scored = false;
    shot.saved = true;
  }
}

function stopShot(shot: Shot): void {
  shot.vx = 0;
  shot.vy = 0;
  shot.vz = 0;
  shot.ax = 0;
  shot.az = 0;
  shot.done = true;
}

function leftPitch(shot: Shot): boolean {
  const tune = config.match;
  if (Math.abs(shot.x) > tune.pitchHalf + 1) {
    return true;
  }
  if (shot.z > tune.ballZ + 8) {
    return true;
  }
  if (shot.z < tune.goalZ - tune.netDepth - 1) {
    return true;
  }
  return false;
}

function resting(shot: Shot): boolean {
  if (shot.age < 0.35) {
    return false;
  }
  if (shot.y > config.match.ballRadius + 0.04) {
    return false;
  }
  const speed = Math.hypot(shot.vx, shot.vy, shot.vz);
  return speed < 0.65;
}

function finish(match: Match, shot: Shot): void {
  match.taken += 1;
  if (shot.scored) {
    match.goals += 1;
    match.note = config.texts.goal;
    sfx.goal();
  } else {
    sfx.miss();
    match.note = shot.saved ? config.texts.saved : config.texts.miss;
  }
  match.noteLeft = 1.6;
  match.shot = null;
  if (match.goals > match.best) {
    match.best = match.goals;
  }
  if (match.taken >= config.match.kicks) {
    match.phase = "done";
  } else {
    match.phase = "aim";
  }
  saveMatch(match);
}
