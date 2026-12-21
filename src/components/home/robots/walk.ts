import { drawFirefly, drawRobot, type Point, type Pose } from "./dots";

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const pulse = (t: number, length: number) => smooth(t * 3) * smooth((length - t) * 3);

// Project the walk onto the ground plane. Every step keeps one boot planted
// at its world position while the other swings past it to the next foothold.
export function walk(from: Point, to: Point, seconds: number, size = 1) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const count = Math.max(1, Math.round(Math.hypot(dx, dy * 1.65) / (4.2 * size)));
  const duration = (count + 1) * seconds;
  function sample(time: number): Pose {
    const progress = clamp(time / duration) * (count + 1);
    const i = Math.min(count, Math.floor(progress));
    const p = progress - i;
    const center = i === 0 ? .5 * p * p
      : i === count ? count - .5 * (1 - p) ** 2
      : progress - .5;
    const lift = Math.sin(Math.PI * p);
    const swing = mix(Math.max(0, i - 1), Math.min(count, i + 1), smooth(p));
    const step = (at: number, raise: number) => ({
      x: dx * (at - center) / count / size,
      y: dy * (at - center) / count / size - raise,
    });
    const planted = step(i, 0);
    const lifted = step(swing, lift * 1.9);
    const direction = Math.sign(dx) || 1;
    return {
      x: from.x + dx * center / count,
      y: from.y + dy * center / count,
      feet: i % 2 ? [planted, lifted] : [lifted, planted],
      bounce: lift * .82,
      sway: (i % 2 ? 1 : -1) * lift,
      look: direction, tilt: direction * .045,
      wave: 0, happy: false, jump: 0,
    };
  }
  return { sample, duration };
}

type Pointer = Point & { attention: number };
export type Scene = (c: CanvasRenderingContext2D, time: number, light: boolean, pointer?: Pointer) => void;

export function notice(pose: Pose, point: Pointer | undefined, size: number) {
  if (!point) return;
  const dx = point.x - pose.x;
  const dy = point.y - (pose.y - 18 * size);
  const attention = point.attention * smooth((41 - Math.hypot(dx, dy) / size) / 24);
  pose.look = mix(pose.look, Math.tanh(dx / 6), attention);
  pose.tilt = mix(pose.tilt, .26 * pose.look * Math.tanh(dy / 8), attention);
  pose.wave = Math.max(pose.wave, attention * smooth(Math.abs(dx) / 7));
}

export function scoutScene(w: number, h: number): Scene {
  const stops = [[.14, .19], [.85, .34], [.28, .73], [.8, .88], [.56, .49], [.08, .63], [.68, .12]];
  const point = ([x, y]: number[]) => ({ x: 17 + (w - 34) * x, y: 36 + (h - 43) * y });
  const routes = stops.map((stop, i) => {
    const from = point(stop);
    const to = point(stops[(i + 1) % stops.length]);
    const path = walk(from, to, .34);
    return { from, to, path, length: path.duration + 4.1 };
  });
  const period = routes.reduce((sum, r) => sum + r.length, 0);

  return (ctx, time, light, pointer) => {
    let t = (time + 1.7) % period;
    for (const { from, to, path, length } of routes) {
      if (t > length) { t -= length; continue; }
      const pose = path.sample(t - .82);
      const arrived = t - .82 - path.duration;
      const direction = Math.sign(to.x - from.x);
      // The firefly takes off from the antenna, waits just above the ground,
      // then flies up to perch again as the scout leans down to investigate.
      const fly = smooth((t - .5) / (path.duration * .7));
      const perch = smooth((arrived - 1.2) / 1.4);
      const airborne = smooth(t / .8) * (1 - smooth((arrived - 2) / .85));
      const bug = {
        x: mix(from.x, to.x, fly) + mix(-1.35, 13 * direction + Math.sin(time * 3), airborne),
        y: mix(from.y, to.y, fly) - 30 + 21 * fly * (1 - perch)
          + airborne * (1.5 * Math.cos(time * 4) - 4 * (1 - fly + perch)),
      };
      pose.look = Math.tanh((bug.x - pose.x) * .25) * smooth(t / .3) * (1 - perch);
      const inspect = pulse(arrived, 1.9);
      pose.tilt = pose.look * (.18 * Math.tanh((bug.y - pose.y + 18) / 9) + .12 * inspect);
      pose.bounce -= 1.2 * inspect;
      pose.wave = .58 * inspect;
      pose.happy = arrived > 2.35;
      notice(pose, pointer, 1);
      drawRobot(ctx, "scout", pose, time + 1.3, light);
      drawFirefly(ctx, bug, time);
      break;
    }
  };
}
