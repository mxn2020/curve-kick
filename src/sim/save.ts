import { config } from "./config";
import { SAVE_VERSION, type Match, type SaveShape } from "./types";

const KEY = "curve-kick";

export function loadMatch(): Match {
  const saved = read();
  const match: Match = {
    phase: "aim",
    yaw: saved?.yaw ?? 0,
    curl: saved?.curl ?? 0,
    goals: 0,
    taken: 0,
    best: saved?.best ?? 0,
    note: config.texts.ready,
    noteLeft: 2,
    shot: null,
    keeperX: 0,
  };
  if (saved && saved.taken > 0 && saved.taken < config.match.kicks) {
    match.goals = saved.goals;
    match.taken = saved.taken;
  }
  return match;
}

function read(): SaveShape | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveShape>;
    return migrate(data);
  } catch {
    return null;
  }
}

function num(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return fallback;
}

function migrate(data: Partial<SaveShape>): SaveShape | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof data.best !== "number" || !Number.isFinite(data.best)) {
    return null;
  }
  return {
    version: SAVE_VERSION,
    best: data.best,
    goals: num(data.goals, 0),
    taken: num(data.taken, 0),
    yaw: num(data.yaw, 0),
    curl: num(data.curl, 0),
  };
}

export function saveMatch(match: Match): void {
  const data: SaveShape = {
    version: SAVE_VERSION,
    best: match.best,
    goals: match.goals,
    taken: match.taken,
    yaw: match.yaw,
    curl: match.curl,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    return;
  }
}
