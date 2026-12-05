import * as THREE from "three";
import { config } from "../sim/config";

const hex = (value: string): number => Number.parseInt(value.slice(1), 16);

export function addPitch(scene: THREE.Scene): void {
  const tune = config.match;
  const dirt = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.dirt) }),
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.y = -0.04;
  scene.add(dirt);
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(tune.pitchHalf * 2 + 4, 42),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.grass) }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, 0, -4);
  scene.add(grass);
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(tune.pitchHalf * 2 + 4, 6),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.grassDark) }),
  );
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(0, 0.012, -8);
  scene.add(stripe);
  line(scene, tune.pitchHalf * 2, 0.12, 0, -4);
  line(scene, 0.12, 28, 0, -2);
  line(scene, tune.goalHalf * 2 + 2, 0.1, 0, tune.goalZ + 4);
  line(scene, 0.1, 4, tune.goalHalf + 1, tune.goalZ + 2);
  line(scene, 0.1, 4, -tune.goalHalf - 1, tune.goalZ + 2);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 2.46, 32),
    new THREE.MeshBasicMaterial({ color: hex(config.palette.line), side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.03, -2);
  scene.add(ring);
  const tee = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.4, 20),
    new THREE.MeshBasicMaterial({ color: hex(config.palette.line), side: THREE.DoubleSide }),
  );
  tee.rotation.x = -Math.PI / 2;
  tee.position.set(0, 0.03, tune.ballZ);
  scene.add(tee);
}

function line(scene: THREE.Scene, width: number, depth: number, x: number, z: number): void {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.02, depth),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.line) }),
  );
  mesh.position.set(x, 0.03, z);
  scene.add(mesh);
}

export function addGoal(scene: THREE.Scene): void {
  const tune = config.match;
  const postMat = new THREE.MeshLambertMaterial({ color: hex(config.palette.post) });
  const postGeo = new THREE.BoxGeometry(tune.postRadius * 2, tune.goalHeight, tune.postRadius * 2);
  const left = new THREE.Mesh(postGeo, postMat);
  left.position.set(-tune.goalHalf, tune.goalHeight / 2, tune.goalZ);
  const right = new THREE.Mesh(postGeo, postMat);
  right.position.set(tune.goalHalf, tune.goalHeight / 2, tune.goalZ);
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(tune.goalHalf * 2, tune.postRadius * 2, tune.postRadius * 2),
    postMat,
  );
  bar.position.set(0, tune.goalHeight, tune.goalZ);
  scene.add(left);
  scene.add(right);
  scene.add(bar);
  const netMat = new THREE.MeshLambertMaterial({
    color: hex(config.palette.net),
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(tune.goalHalf * 2, tune.goalHeight), netMat);
  back.position.set(0, tune.goalHeight / 2, tune.goalZ - tune.netDepth);
  scene.add(back);
}
