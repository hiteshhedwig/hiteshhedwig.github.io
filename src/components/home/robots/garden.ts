import { dot, drawHeart, drawRobot, stamp, type Context, type Point } from "./dots";
import { clamp, mix, notice, pulse, smooth, walk, type Scene } from "./walk";

const pot = stamp([
  "+++++++++++++",
  "ooooooooooooo",
  " ----------- ",
  " -ooooooooo- ",
  "  -ooooooo-  ",
  "  -ooooooo-  ",
  "   -------   ",
]);
const leaf = stamp(["   ++  ", " ooooo+", "oooooo ", "  ---  "]);
const tank = stamp([
  "   +++   ",
  "  +   +  ",
  " +     + ",
  "+++++++++",
  "ooooooooo",
  "ooooooooo",
  "ooooooooo",
  "ooooooooo",
  " ------- ",
]);

function flower(c: Context, index: number, time: number, light: boolean, growth: number) {
  const greens = light ? ["#41614b", "#568259", "#7a9d68"] : ["#55775c", "#88b281", "#b3ce8e"];
  const petal = (light ? ["#ce6b6b", "#c78c29", "#778dc4"] : ["#eea394", "#efc17c", "#a9bfed"])[index % 3];
  // Straighten the same stem, from the roots to the tip. The leaves and
  // the blossom stay attached to their own joints as the plant recovers.
  let x = 0, y = -6;
  let angle = 0;
  for (let i = 0; i < 15; i++) {
    angle = -2.74 * smooth((i - 5) / 10) * (1 - growth) + .095 * Math.sin(time * 2 + i * .13);
    x += Math.sin(angle);
    y -= Math.cos(angle);
    dot(c, x, y, greens[1], .49);
    if (i === 3 || i === 6) {
      c.save();
      c.translate(x, y);
      c.scale(i === 3 ? -1 : 1, 1);
      c.rotate(mix(.1, -.59, growth));
      leaf(c, greens, 3.4, -1.5);
      c.restore();
    }
  }
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const open = smooth((growth - .28) / .72);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.save();
    c.translate(0, -1.55);
    c.scale(.63 + .37 * open, .34 + .66 * open);
    for (let j = 0; j < 4; j++) {
      dot(c, 0, -j, petal);
      if (j === 1 || j === 2) {
        dot(c, -1, -j, petal);
        dot(c, 1, -j, petal);
      }
    }
    c.restore();
  }
  dot(c, 0, 0, "#88603f", 1.57);
  dot(c, 0, 0, "#f4d998", 1.07);
  c.restore();
  pot(c, light ? ["#875842", "#bd7752", "#cf926d"] : ["#95664c", "#c78763", "#e6ae88"], 0, -6);
}

// A camera cone, scan line and four tracking corners. Keep all three
// referenced to the same object as the robot shifts its attention.
function scan(c: Context, eye: Point, t: number, light: boolean) {
  const focus = smooth((t - 2.7) / .44);
  const x = mix(56.5, 29.7, focus), y = mix(-10, -4.65, focus);
  const halfW = mix(10.7, 9.7, focus), halfH = mix(11, 6, focus);
  const left = x - halfW, right = x + halfW;
  const top = y - halfH, bottom = y + halfH;
  const opacity = pulse(t, 3.8);
  const hue = light ? "#467c99" : "#9fc9e2";
  c.save();
  c.fillStyle = hue;
  c.strokeStyle = hue;
  c.beginPath();
  c.moveTo(eye.x, eye.y);
  if (eye.y > top) c.lineTo(left, top);
  c.lineTo(right, top);
  c.lineTo(right, bottom);
  c.lineTo(left, bottom);
  c.closePath();
  c.globalAlpha = .082 * opacity;
  c.fill();
  c.globalAlpha = .62 * opacity;
  c.lineWidth = .33;
  c.setLineDash([.6, .9]);
  c.stroke();
  c.setLineDash([]);
  const sweep = .5 - .5 * Math.cos(t * Math.PI);
  c.beginPath();
  c.moveTo(eye.x, eye.y);
  c.lineTo(right, mix(top, bottom, sweep));
  c.stroke();
  c.globalAlpha = opacity;
  const locked = (t > 1.25 && t < 2.7) || t > 3.24;
  c.strokeStyle = locked ? (light ? "#498161" : "#96c7a0") : hue;
  c.lineWidth = .67;
  c.lineCap = "round";
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + dx * (halfW - 2.6), y + dy * halfH);
      c.lineTo(x + dx * halfW, y + dy * halfH);
      c.lineTo(x + dx * halfW, y + dy * (halfH - 2.6));
      c.stroke();
    }
  }
  c.restore();
}

function thought(c: Context, at: Point, size: number, light: boolean) {
  const rim = light ? "#73838e" : "#b5c6d4";
  c.save();
  c.translate(at.x, at.y);
  c.scale(size, size);
  dot(c, -10, 7, rim, .52);
  dot(c, -7.8, 5.6, rim, .7);
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18;
    dot(c, 8 * Math.cos(a), 6.6 * Math.sin(a), rim, .37);
  }
  c.fillStyle = light ? "#5185a7" : "#8cbdd9";
  c.beginPath();
  c.moveTo(0, -4.65);
  c.bezierCurveTo(-.6, -3.1, -3.45, -.7, -3.45, 1);
  c.bezierCurveTo(-3.45, 5.3, 3.45, 5.3, 3.45, 1);
  c.bezierCurveTo(3.45, -.7, .6, -3.1, 0, -4.65);
  c.fill();
  c.beginPath();
  c.arc(0, 1, 2, 2, 3.1);
  c.lineCap = "round";
  c.lineWidth = .57;
  c.strokeStyle = "#e0f0f7";
  c.stroke();
  c.restore();
}

function wateringCan(c: Context, handle: Point, angle: number, light: boolean) {
  const enamel = light ? ["#396160", "#51827d", "#76a9a1"] : ["#50847c", "#78b4a9", "#abd6c9"];
  c.save();
  c.translate(handle.x, handle.y);
  c.rotate(angle);
  for (let i = 0; i < 7; i++) {
    dot(c, 4 + i, 5 - i, enamel[1]);
    dot(c, 4 + i, 6 - i, enamel[2]);
  }
  for (let i = -1; i <= 1; i++) dot(c, 10 + i, -1 + i, enamel[2], .54);
  // Occlude the forearm behind the dotted tank when the wrist turns.
  c.clearRect(-4.4, 2.6, 8.8, 5.8);
  tank(c, enamel, 0, 0);
  c.restore();
}

function pour(c: Context, handle: Point, angle: number, elapsed: number, light: boolean) {
  // Rotate the tip around the handle. Drops travel in short ballistic arcs.
  const x = handle.x + 10 * Math.cos(angle) + Math.sin(angle);
  const y = handle.y + 10 * Math.sin(angle) - Math.cos(angle);
  const blue = light ? "#3678a5" : "#9ecdec";
  for (let i = 0; i < 11; i++) {
    const t = (elapsed - i * .115) / .52;
    if (t < 0 || t > 1) continue;
    const dx = (6.65 + .5 * Math.sin(i * 4)) * t;
    const dy = (-6 - y) * t * t;
    dot(c, x + dx - .62, y + dy - t * .82, blue, .32);
    dot(c, x + dx, y + dy, blue, .59);
  }
}

// Sparse tufts mark the ground when the camera follows a step.
function ground(c: Context, pan: number, light: boolean) {
  c.save();
  const color = light ? "#63845b" : "#87ab8b";
  for (const offset of [4, 18, 38, 49, 66]) {
    const x = (offset - pan + 70) % 70;
    c.globalAlpha = .52 * smooth(x / 5) * smooth((70 - x) / 5);
    for (let i = -1; i <= 1; i++) {
      dot(c, x + i * .7, .6, color, .35);
      dot(c, x + i * 1.5, i === 0 ? -1 : -.3, color, .32);
    }
    dot(c, x - 3.5, 1.4, color, .32);
  }
  c.restore();
}

export function gardenScene(w: number, h: number, compact: boolean): Scene {
  const origin = (w - 70) / 2;
  const floor = compact ? h - 4 : 40 + (h - 52) * .61;
  const spacing = 70;
  const near = 22.5;
  const approach = walk({ x: 13, y: 0 }, { x: near, y: 0 }, .29);
  const onward = walk({ x: near, y: 0 }, { x: 13 + spacing, y: 0 }, .27);
  const move = 10.7;
  const cycle = move + onward.duration + .95;
  return (c, time, light, pointer) => {
    const clock = time + 1.76;
    const t = clock % cycle;
    const index = Math.floor(clock / cycle);
    const robot = t < move ? approach.sample(t - 4.3) : onward.sample(t - move);
    const pan = spacing * clamp((robot.x - near) / (spacing + 13 - near));
    robot.x -= pan;
    const bend = pulse(t - 3.32, .82) + pulse(t - cycle + .81, .78);
    const raised = smooth((t - 3.88) / .44) * smooth((cycle - .52 - t) / .42);
    const tip = smooth((t - 5.87) / .68) * smooth((9.02 - t) / .68);
    const lookDown = pulse(t - 2.66, 1.31);
    const carry = smooth((t - 3.3) / .56) * smooth((cycle - t) / .48);
    const handle = {
      x: 13.7 + 2.8 * tip,
      y: -8.3 - raised * (3.1 + robot.bounce * .52) - tip * 5.95,
    };
    robot.grip = { x: mix(7.2 + robot.sway, handle.x, carry), y: mix(-5.45, handle.y, carry) };
    robot.tilt = .08 + .23 * lookDown + .08 * tip - .17 * pulse(t - 8.55, 1.9);
    robot.bounce -= bend * .78;
    robot.happy = t > 9 && t < 10.4;
    const hop = clamp((t - 9.28) / .47);
    robot.jump = 6 * hop * (1 - hop);
    if (pointer && robot.happy) notice(robot, { ...pointer, x: pointer.x - origin, y: pointer.y - floor }, 1);

    c.save();
    c.translate(origin, floor);
    ground(c, pan, light);
    // Track the robot to the next pot instead of undoing the bloom on repeat.
    for (const next of [0, 1]) {
      const x = 57.5 + spacing * next - pan;
      if (x < 0 || x > 74) continue;
      c.save();
      c.globalAlpha = smooth((x - 40) / 17) * smooth((74 - x) / 16);
      c.translate(x, 0);
      flower(c, index + next, time, light, next ? 0 : smooth((t - 7.06) / 1.95));
      c.restore();
    }

    drawRobot(c, "radio", robot, time + .84, light);
    const can = { x: robot.x + handle.x, y: handle.y - robot.jump };
    const angle = tip * .775;
    wateringCan(c, can, angle, light);
    pour(c, can, angle, t - 6.55, light);
    if (t < 3.8) {
      const eye = { x: robot.x + 8.9, y: -18.5 + 7 * robot.tilt };
      scan(c, eye, t, light);
    }
    const idea = pulse(t - 1.37, 2.36);
    if (idea) thought(c, { x: 34, y: -32 + .35 * Math.sin(time * 3) }, idea, light);
    drawHeart(c, { x: 58.5, y: -31.5 }, (t - 9.02) / 1.59);
    c.restore();
  };
}
