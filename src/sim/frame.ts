export interface Planar {
  x: number;
  z: number;
}

// Yaw 0 forward is (0, 0, -1). This is the only sin/cos of yaw.
// Callers set mesh.rotation.y to -yaw.
// right = (-fwd.z, fwd.x). Yaw 0 yields (1, 0).
export function aimPlanar(yaw: number): Planar {
  const x = Math.sin(yaw);
  const z = -Math.cos(yaw);
  return { x, z };
}

export function yawToRotationY(yaw: number): number {
  return -yaw;
}

export function rightOf(fwd: Planar): Planar {
  const x = -fwd.z;
  const z = fwd.x;
  return { x, z };
}
