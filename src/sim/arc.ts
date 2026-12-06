import { aimPlanar, rightOf } from "./frame";
import { config } from "./config";
import type { Body, Point, Shot } from "./types";

export function launchShot(yaw: number, curl: number): Shot {
  const fwd = aimPlanar(yaw);
  const right = rightOf(fwd);
  const tune = config.match;
  const bend = curl * tune.curlAccel;
  return {
    x: 0,
    y: tune.ballRadius,
    z: tune.ballZ,
    vx: fwd.x * tune.power,
    vy: tune.loft,
    vz: fwd.z * tune.power,
    ax: right.x * bend,
    az: right.z * bend,
    age: 0,
    linger: 0,
    scored: false,
    saved: false,
    done: false,
    keeperTarget: 0,
    keeperSpeed: 0,
  };
}

export function stepBody(body: Body, dt: number): void {
  const tune = config.match;
  body.vx += body.ax * dt;
  body.vy += tune.gravity * dt;
  body.vz += body.az * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  body.z += body.vz * dt;
  if (body.y >= tune.ballRadius) {
    return;
  }
  body.y = tune.ballRadius;
  if (body.vy < -tune.stickSpeed) {
    body.vy *= -tune.bounce;
    body.ax *= tune.curlKeep;
    body.az *= tune.curlKeep;
  } else {
    body.vy = 0;
  }
  const drag = Math.exp(-tune.groundDamp * dt);
  body.vx *= drag;
  body.vz *= drag;
}

export function integrate(body: Body, dt: number, onCross?: (prev: Point) => void): void {
  const parts = config.match.substeps;
  const h = dt / parts;
  for (let i = 0; i < parts; i += 1) {
    const prev = { x: body.x, y: body.y, z: body.z };
    stepBody(body, h);
    resolveWoodwork(body);
    const crossed = prev.z > config.match.goalZ && body.z <= config.match.goalZ;
    if (onCross && crossed) {
      onCross(prev);
    }
  }
}

export function sampleArc(yaw: number, curl: number, out: Point[]): void {
  const body = launchShot(yaw, curl);
  const dt = config.match.previewDt;
  for (let i = 0; i < out.length; i += 1) {
    integrate(body, dt);
    const spot = out[i];
    if (!spot) {
      continue;
    }
    spot.x = body.x;
    spot.y = body.y;
    spot.z = body.z;
  }
}

function resolveWoodwork(body: Body): void {
  const tune = config.match;
  const reach = tune.postRadius + tune.ballRadius;
  bouncePost(body, -tune.goalHalf, reach);
  bouncePost(body, tune.goalHalf, reach);
  bounceBar(body, reach);
}

function bouncePost(body: Body, postX: number, reach: number): void {
  const tune = config.match;
  if (body.y > tune.goalHeight) {
    return;
  }
  const dx = body.x - postX;
  const dz = body.z - tune.goalZ;
  const dist = Math.hypot(dx, dz);
  if (dist >= reach || dist <= 0.0001) {
    return;
  }
  const nx = dx / dist;
  const nz = dz / dist;
  body.x = postX + nx * reach;
  body.z = tune.goalZ + nz * reach;
  const vn = body.vx * nx + body.vz * nz;
  if (vn < 0) {
    body.vx -= 2 * vn * nx;
    body.vz -= 2 * vn * nz;
  }
  body.vx *= 0.62;
  body.vz *= 0.62;
}

function bounceBar(body: Body, reach: number): void {
  const tune = config.match;
  if (Math.abs(body.x) > tune.goalHalf) {
    return;
  }
  const dy = body.y - tune.goalHeight;
  const dz = body.z - tune.goalZ;
  const dist = Math.hypot(dy, dz);
  if (dist >= reach || dist <= 0.0001) {
    return;
  }
  const ny = dy / dist;
  const nz = dz / dist;
  body.y = tune.goalHeight + ny * reach;
  body.z = tune.goalZ + nz * reach;
  const vn = body.vy * ny + body.vz * nz;
  if (vn < 0) {
    body.vy -= 2 * vn * ny;
    body.vz -= 2 * vn * nz;
  }
}
