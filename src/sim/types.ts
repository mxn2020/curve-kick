export const SAVE_VERSION = 1;

export type Phase = "aim" | "fly" | "done";

export interface Point {
  x: number;
  y: number;
  z: number;
}

export interface Body extends Point {
  vx: number;
  vy: number;
  vz: number;
  ax: number;
  az: number;
}

export interface Shot extends Body {
  age: number;
  linger: number;
  scored: boolean;
  done: boolean;
}

export interface Match {
  phase: Phase;
  yaw: number;
  curl: number;
  goals: number;
  taken: number;
  best: number;
  note: string;
  noteLeft: number;
  shot: Shot | null;
}

export interface SaveShape {
  version: number;
  best: number;
  goals: number;
  taken: number;
  yaw: number;
  curl: number;
}
