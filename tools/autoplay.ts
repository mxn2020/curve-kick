/** Headless sim of Curve Kick: same match.ts/arc.ts, human-limited bots. Env N = matches per bot. */
import { integrate, launchShot } from "../src/sim/arc";
import { config } from "../src/sim/config";
import { kick, restart, stepMatch } from "../src/sim/match";
import type { Match } from "../src/sim/types";

const N = Number(process.env.N ?? 400);
const T = config.match;
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Where a shot crosses the goal line (x, y), or null if it never does. */
function cross(yaw: number, curl: number): { x: number; y: number; t: number } | null {
  const s = launchShot(yaw, curl);
  for (let i = 0; i < 400; i++) { const pz = s.z; integrate(s, 1 / 60); if (pz > T.goalZ && s.z <= T.goalZ) return { x: s.x, y: s.y, t: (i + 1) / 60 }; }
  return null;
}
const keeperEnd = (target: number, start: number, speed: number, t: number): number => { const d = target - start, m = Math.max(0, t - T.keeper.delay) * speed; return start + Math.sign(d) * Math.min(Math.abs(d), m); };

interface Bot { name: string; plan(m: Match, g: () => number): [number, number] }
const gauss = (r: () => number) => (r() + r() + r() - 1.5) * 2;
const lineYaw = (x: number) => Math.atan(x / (T.ballZ - T.goalZ));
const BOTS: Bot[] = [
  { name: "pro", plan(m, r) {
    let best: [number, number] = [0, 0], bm = -1;
    for (let yaw = -T.maxYaw; yaw <= T.maxYaw; yaw += 0.03) for (let curl = -1; curl <= 1.001; curl += 0.1) {
      const c = cross(yaw, curl); if (!c || Math.abs(c.x) > T.goalHalf - T.ballRadius - 0.35 || c.y > T.goalHeight - 0.6 || c.y < 0.3) continue;
      const tgt = Math.max(-T.goalHalf, Math.min(T.goalHalf, (T.ballZ - T.goalZ) * Math.tan(yaw)));
      const k = keeperEnd(tgt, m.keeperX, T.keeper.speed0 + T.keeper.speedStep * m.taken, c.t);
      const mar = Math.abs(c.x - k) - T.keeper.half; if (mar > bm) { bm = mar; best = [yaw, curl]; }
    }
    return [best[0] + gauss(r) * 0.02, best[1] + gauss(r) * 0.08];
  } },
  { name: "casual", plan(m, r) { const side = m.keeperX > 0 ? -1 : 1; return [lineYaw(side * (1.8 + r() * 1.2)) + gauss(r) * 0.035, gauss(r) * 0.08]; } },
  { name: "slow", plan(_m, r) { return [lineYaw((r() * 2 - 1) * 3.2) + gauss(r) * 0.06, gauss(r) * 0.15]; } },
  { name: "idle", plan() { return [0, 0]; } },
];

function play(bot: Bot, seed: number): number {
  const r = rng(seed);
  const m: Match = { phase: "aim", yaw: 0, curl: 0, goals: 0, taken: 0, best: 0, note: "", noteLeft: 0, shot: null, keeperX: 0 };
  restart(m);
  while (m.phase !== "done") {
    for (let i = 0; i < 40; i++) stepMatch(m, 1 / 60); // keeper walks home
    const [yaw, curl] = bot.plan(m, r);
    m.yaw = Math.max(-T.maxYaw, Math.min(T.maxYaw, yaw)); m.curl = Math.max(-1, Math.min(1, curl));
    kick(m);
    for (let i = 0; i < 2000 && m.phase === "fly"; i++) stepMatch(m, 1 / 30);
  }
  return m.goals;
}

console.log(`win = ${T.goalsToWin}+ goals of ${T.kicks}`);
console.log("bot      win%   avg goals   goals 0..5");
for (const bot of BOTS) {
  const h = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < N; i++) h[play(bot, 500 + i)]++;
  const win = h.slice(T.goalsToWin).reduce((a, b) => a + b, 0);
  const avg = h.reduce((a, b, g) => a + b * g, 0) / N;
  console.log(bot.name.padEnd(8), String(Math.round((100 * win) / N)).padStart(4), avg.toFixed(2).padStart(10), "  ", h.map((x) => Math.round((100 * x) / N)).join("/"));
}
