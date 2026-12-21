// Each character is drawn on a dot grid. The origin is on the floor between
// the boots, so the head, arms and chassis can move without shifting the feet.
export type Model = "scout" | "radio";
export type Point = { x: number; y: number };
export type Context = CanvasRenderingContext2D;

const night = {
  scout: ["#9b7655", "#d2a373", "#efd09d"],
  radio: ["#607991", "#92b1c9", "#bcd2e0"],
};

const day = {
  scout: ["#784b32", "#b57741", "#8b562b"],
  radio: ["#445570", "#6583a7", "#416186"],
};

const face = [
  "   +++++++++++   ",
  "  +oooooooooooo  ",
  " +oo         ooo ",
  " oo           oo ",
  " o             o ",
  " o             o ",
  " o             o ",
  " o             o ",
  " oo           oo ",
  " ooo         ooo ",
  "  -ooooooooooo-  ",
  "   -----------   ",
];
const torso = [
  " +++++++++ ",
  "+oooooooooo",
  "ooo-----ooo",
  "ooo-+++-ooo",
  "ooo-----ooo",
  " -ooooooo- ",
  "  -------  ",
];
const boot = [" ooo ", "ooooo", "-----"];
const mitt = [" o+ ", "oooo", " oo "];
const heart = [" oo oo ", "ooooooo", "ooooooo", " ooooo ", "  ooo  ", "   o   "];

// Batch the circles of each shade into one fill per moving part.
export function stamp(rows: string[]) {
  const layers = [..."-o+"].map(mark => {
    const dots = new Path2D();
    rows.forEach((row, y) => [...row].forEach((cell, i) => {
      if (cell !== mark) return;
      const x = i - (row.length - 1) / 2;
      dots.moveTo(x + .415, y);
      dots.arc(x, y, .415, 0, Math.PI * 2);
    }));
    return dots;
  });
  return (ctx: Context, colors: string[], x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    layers.forEach((layer, i) => {
      if (colors[i]) {
        ctx.fillStyle = colors[i];
        ctx.fill(layer);
      }
    });
    ctx.restore();
  };
}

const head = stamp(face);
const body = stamp(torso);
const foot = stamp(boot);
const hand = stamp(mitt);
const love = stamp(heart);

export function dot(c: Context, x: number, y: number, color: string, radius = .415) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fill();
}

export function drawHeart(c: Context, at: Point, phase: number) {
  if (phase <= 0 || phase >= 1) return;
  c.save();
  c.globalAlpha = Math.min(1, phase * 6, (1 - phase) * 3);
  love(c, ["", "#d58e87"], at.x, at.y - 6.9 * phase);
  c.restore();
}

export function drawFirefly(c: Context, at: Point, time: number) {
  const flap = Math.sin(time * 21);
  for (const sign of [-1, 1]) {
    dot(c, at.x + sign, at.y - .7, "#a7b6bc");
    dot(c, at.x + sign * 1.8, at.y - 1.1 + flap, "#a7b6bc");
  }
  dot(c, at.x, at.y, "#c59b52", .56);
  dot(c, at.x, at.y + 1, "#f2d483", .68 + .18 * Math.sin(time * 4));
}

export interface Pose extends Point {
  feet: [Point, Point];
  sway: number;
  bounce: number;
  look: number;
  tilt: number;
  wave: number;
  happy: boolean;
  jump: number;
  grip?: Point;
}

function expression(c: Context, look: number, happy: boolean, blink: boolean) {
  // A pale, rounded face keeps the eyes dark even against a night background.
  c.fillStyle = "#f8e6c9";
  c.beginPath();
  c.roundRect(-6.55, -3.88, 13.1, 7.76, 3.55);
  c.fill();
  c.save();
  c.translate(look * .72, 0);
  const ink = "#403d44";
  c.lineWidth = .58;
  c.lineCap = "round";
  c.strokeStyle = ink;
  for (const side of [-1, 1]) {
    const eye = side * 3.05;
    c.fillStyle = "#e6a28d";
    c.beginPath();
    c.ellipse(eye + side * .85, 1.1, 1.04, .58, 0, 0, Math.PI * 2);
    c.fill();
    if (happy || blink) {
      c.beginPath();
      c.moveTo(eye - .92, -.16);
      c.quadraticCurveTo(eye, happy ? -1.78 : .14, eye + .92, -.16);
      c.stroke();
    } else {
      c.fillStyle = ink;
      c.beginPath();
      c.ellipse(eye, -.65, .86, 1.13, 0, 0, Math.PI * 2);
      c.fill();
      dot(c, eye - .25, -1.06, "#fff8ec", .26);
    }
  }
  c.beginPath();
  c.moveTo(-1.05, .72);
  c.bezierCurveTo(-.66, 1.86, .66, 1.86, 1.05, .72);
  c.stroke();
  c.restore();
}

// Keep the mitten on the handle while the arm bends and telescopes.
// The two links meet below the straight line from shoulder to hand.
function reach(c: Context, colors: string[], x: number, y: number) {
  const elbow = { x: x * .5 - y * .23, y: y * .5 + x * .23 };
  const links = [{ x: 0, y: 0 }, elbow, { x, y }];
  for (let i = 0; i < 2; i++) {
    const start = links[i], end = links[i + 1];
    const dx = end.x - start.x, dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const n = Math.max(1, Math.round(length));
    for (let j = 0; j < n; j++) {
      const a = start.x + dx * j / n, b = start.y + dy * j / n;
      dot(c, a, b, colors[1]);
      dot(c, a - dy / length, b + dx / length, colors[0]);
    }
  }
  hand(c, colors, x, y - 1);
}

function drawArms(c: Context, colors: string[], pose: Pose, lift: number, time: number) {
  const [shade, shell, trim] = colors;
  const { look, wave, sway, grip } = pose;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 5.7, -10);
    if (side === 1 && grip) {
      reach(c, colors, grip.x - 5.7 - sway * .35, grip.y + 10 + lift);
    } else {
      c.scale(side, 1);
      const greeting = side * look > 0 ? wave : 0;
      c.rotate(-.4 + side * sway * .52 - greeting * .97);
      for (let j = 0; j < 3; j++) {
        dot(c, 0, j, shell);
        dot(c, 1, j, trim);
      }
      c.translate(0, 3);
      c.rotate(-greeting * (.91 + .48 * Math.sin(time * 12)));
      dot(c, 0, 0, shell);
      dot(c, 1, 0, shade);
      hand(c, colors, .5, .8);
    }
    c.restore();
  }
}

export function drawRobot(
  c: Context, model: Model, pose: Pose, time: number, light: boolean,
) {
  const colors = light ? day[model] : night[model];
  const [shade, shell, trim] = colors;
  const { x, y, sway, bounce, feet, look, tilt, happy } = pose;
  const idle = Math.sin(time * 2.5);
  const blink = time % 3.9 < .14 || time % 7.3 < .11;
  const lift = bounce + idle * .22;
  c.save();
  c.translate(x, y);

  c.save();
  const ground = light ? "#536473" : "#8497ad";
  for (let i = -8; i <= 8; i++) {
    c.globalAlpha = .34 - .033 * Math.abs(i);
    dot(c, i, 1, ground);
    if (Math.abs(i) < 6) dot(c, i, 2, ground);
  }
  c.restore();
  c.translate(0, -pose.jump);
  for (const [index, step] of feet.entries()) {
    const side = index ? 1 : -1;
    const hip = side * 2.6;
    for (let j = 0; j < 4; j++) {
      const t = j / 4;
      dot(c, hip + step.x * t, -6 - lift + (4 + step.y + lift) * t, shade);
      dot(c, hip + step.x * t + side, -6 - lift + (4 + step.y + lift) * t, shell);
    }
    foot(c, colors, hip + step.x, -2 + step.y + side * .55);
  }

  c.translate(sway * .35, -lift);
  drawArms(c, colors, pose, lift, time);
  body(c, colors, 0, -11);
  for (const i of [-1, 0, 1]) dot(c, i, -12, shade);

  c.translate(look * .9, -18.5 + .2 * idle);
  c.rotate(tilt + .035 * sway);
  if (model === "radio") {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        dot(c, side * (5 + .35 * j), -6 - j, shell);
        dot(c, side * (6 + .35 * j), -6 - j, j === 3 ? trim : shade);
      }
      dot(c, side * 6.75, -10, trim, .66);
    }
  } else {
    for (let j = 0; j < 4; j++) dot(c, -.35 * j + .15 * idle, -6 - j, shade);
    dot(c, -1.4 + .15 * idle, -10, trim, 1);
  }
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 2; j++) dot(c, 8 * side, j, shade);
  }
  head(c, colors, 0, -5.5);
  expression(c, look, happy, blink);
  c.restore();
}
