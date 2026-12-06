import { config } from "../sim/config";
import { sampleArc } from "../sim/arc";
import { yawToRotationY } from "../sim/frame";
import type { Match } from "../sim/types";
import type { Point } from "../sim/types";
import type { World } from "./boot";

const spots: Point[] = [];

function spotsFor(count: number): Point[] {
  while (spots.length < count) {
    spots.push({ x: 0, y: 0, z: 0 });
  }
  return spots;
}

export function resize(world: World): void {
  const canvas = world.renderer.domElement;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width < 1 || height < 1) {
    return;
  }
  const ratio = world.renderer.getPixelRatio();
  const wide = Math.floor(width * ratio);
  const tall = Math.floor(height * ratio);
  if (canvas.width !== wide || canvas.height !== tall) {
    world.renderer.setSize(width, height, false);
  }
  const narrow = width / height < 0.85;
  const fov = narrow ? 70 : 52;
  if (world.camera.fov !== fov) {
    world.camera.fov = fov;
  }
  world.camera.aspect = width / height;
  world.camera.updateProjectionMatrix();
}

export function paint(world: World, match: Match): void {
  const tune = config.match;
  const shot = match.shot;
  const x = shot ? shot.x : 0;
  const y = shot ? shot.y : tune.ballRadius;
  const z = shot ? shot.z : tune.ballZ;
  world.ball.position.set(x, y, z);
  world.ball.rotation.x = -z * 2.4;
  world.ball.rotation.z = x * 2.4;
  world.shadow.position.set(x, 0.035, z);
  const lift = Math.min(1.4, y / 3);
  world.shadow.scale.setScalar(1 + lift);
  world.keeper.position.x = match.keeperX;
  const aiming = match.phase === "aim";
  world.arrow.visible = aiming;
  world.arrow.position.set(0, 0.04, tune.ballZ);
  world.arrow.rotation.y = yawToRotationY(match.yaw);
  const samples = spotsFor(world.dots.length);
  if (aiming) {
    sampleArc(match.yaw, match.curl, samples);
  }
  for (let i = 0; i < world.dots.length; i += 1) {
    const dot = world.dots[i];
    const spot = samples[i];
    if (!dot || !spot) {
      continue;
    }
    dot.visible = aiming;
    dot.position.set(spot.x, Math.max(spot.y, 0.16), spot.z);
  }
  placeCamera(world, x, z);
  world.renderer.render(world.scene, world.camera);
}

function placeCamera(world: World, ballX: number, ballZ: number): void {
  const narrow = world.camera.aspect < 0.85;
  const back = narrow ? 16 : 11;
  const up = narrow ? 9.4 : 5.5;
  world.camera.position.set(ballX * 0.22, up, ballZ + back);
  world.look.set(ballX * 0.35, 1.15, config.match.goalZ);
  world.camera.lookAt(world.look);
}
