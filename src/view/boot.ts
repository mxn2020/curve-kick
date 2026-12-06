import * as THREE from "three";
import { config } from "../sim/config";
import { addGoal, addPitch } from "./pitch";

export interface World {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  ball: THREE.Mesh;
  keeper: THREE.Group;
  shadow: THREE.Mesh;
  arrow: THREE.Group;
  dots: THREE.Mesh[];
  look: THREE.Vector3;
}

const hex = (value: string): number => Number.parseInt(value.slice(1), 16);

export function makeWorld(canvas: HTMLCanvasElement): World {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex(config.palette.sky));
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 200);
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(-8, 18, 12);
  scene.add(sun);
  addPitch(scene);
  addGoal(scene);
  const ball = makeBall();
  scene.add(ball);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(config.match.ballRadius * 1.2, 16),
    new THREE.MeshBasicMaterial({ color: hex(config.palette.shadow), transparent: true, opacity: 0.35 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  const arrow = makeArrow();
  scene.add(arrow);
  const dots = makeDots();
  for (const dot of dots) {
    scene.add(dot);
  }
  const keeper = new THREE.Group();
  const km = new THREE.MeshLambertMaterial({ color: 0xb61537 });
  const kb = new THREE.Mesh(new THREE.BoxGeometry(config.match.keeper.half * 2, 1.5, 0.4), km);
  kb.position.y = 0.9;
  const kh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), new THREE.MeshLambertMaterial({ color: 0xf2c9a0 }));
  kh.position.y = 1.85;
  keeper.add(kb, kh);
  keeper.position.z = config.match.goalZ + 0.3;
  scene.add(keeper);
  const look = new THREE.Vector3();
  return { renderer, scene, camera, ball, keeper, shadow, arrow, dots, look };
}

function makeBall(): THREE.Mesh {
  const radius = config.match.ballRadius;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.ball) }),
  );
  const patch = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.42, 10, 8),
    new THREE.MeshLambertMaterial({ color: hex(config.palette.ballDark) }),
  );
  patch.position.set(0, 0.04, radius * 0.78);
  ball.add(patch);
  return ball;
}

function makeArrow(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: hex(config.palette.aim) });
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 2.4), mat);
  shaft.position.set(0, 0.06, -1.5);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 12), mat);
  head.rotation.x = -Math.PI / 2;
  head.position.set(0, 0.06, -2.9);
  group.add(shaft);
  group.add(head);
  return group;
}

function makeDots(): THREE.Mesh[] {
  const dots: THREE.Mesh[] = [];
  const geo = new THREE.SphereGeometry(0.08, 8, 8);
  const mat = new THREE.MeshBasicMaterial({ color: hex(config.palette.aim) });
  const count = config.match.previewSteps;
  for (let i = 0; i < count; i += 1) {
    dots.push(new THREE.Mesh(geo, mat));
  }
  return dots;
}
