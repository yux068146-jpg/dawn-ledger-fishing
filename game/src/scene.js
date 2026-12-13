"use strict";
// All of Dawn Ledger's art is drawn here: a sunrise lake, a wooden dock,
// and one patient angler. Flat shapes keep every screenshot readable.
const W = 1280;
const H = 720;
const HORIZON = 408;
const DOCK = { x: 118, y: 548, w: 330, h: 22 };
const ANGLER = { x: 330, y: 548 };

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, "#2c4a6b");
  sky.addColorStop(0.45, "#7d7fa8");
  sky.addColorStop(0.75, "#e8956d");
  sky.addColorStop(1, "#f7c873");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, HORIZON);
  // low sun with a soft halo
  const sunX = 880;
  const sunY = 372;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 210);
  halo.addColorStop(0, "rgba(255,214,140,0.85)");
  halo.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 220, sunY - 220, 440, 440);
  ctx.fillStyle = "#ffe3a3";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
  ctx.fill();
  // dawn clouds, drifting slowly
  ctx.fillStyle = "rgba(255,205,170,0.30)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * 6) % (W + 260)) - 130;
    const cy = 62 + (i % 3) * 52;
    cloud(ctx, cx, cy, 38 + (i % 2) * 18);
  }
  // birds
  ctx.strokeStyle = "rgba(38,44,66,0.8)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = 180 + i * 92 + Math.sin(t * 0.7 + i) * 8;
    const by = 108 + (i % 2) * 34 + Math.cos(t + i * 2) * 4;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}
function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.7, r * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.7, y + 6, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.75, y + 5, r * 1.05, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
}
function drawMountains(ctx) {
  ridge(ctx, "#4a5d7e", HORIZON, [0, 318, 150, 238, 300, 322, 470, 205, 640, 330, 820, 252, 1010, 338, 1160, 268, 1280, 330]);
  ridge(ctx, "#33475e", HORIZON, [0, 372, 190, 292, 390, 378, 560, 300, 760, 386, 950, 316, 1130, 388, 1280, 340]);
  // pine shore line
  ctx.fillStyle = "#1e3a38";
  ctx.fillRect(0, HORIZON - 16, W, 18);
  for (let x = 6; x < W; x += 26) {
    const h = 34 + ((x * 37) % 30);
    pine(ctx, x, HORIZON - 8, h, "#1e3a38");
  }
}
function ridge(ctx, color, base, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, base);
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.lineTo(W, base);
  ctx.closePath();
  ctx.fill();
}
function pine(ctx, x, baseY, h, color) {
  ctx.fillStyle = color;
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.52 - tier * 0.12);
    const y = baseY - tier * h * 0.26;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y - h * 0.52);
    ctx.closePath();
    ctx.fill();
  }
}
function drawSun(ctx) {
  ctx.fillStyle = "#ffe3a3";
  ctx.beginPath();
  ctx.arc(880, HORIZON - 14, 44, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
}
function drawLake(ctx, t) {
  const water = ctx.createLinearGradient(0, HORIZON, 0, H);
  water.addColorStop(0, "#e8a06a");
  water.addColorStop(0.18, "#7d86a0");
  water.addColorStop(0.5, "#33566b");
  water.addColorStop(1, "#17384a");
  ctx.fillStyle = water;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 12 + i * 6.4;
    const spread = 26 + i * 3.1;
    const wobble = Math.sin(t * 2.2 + i * 1.9) * 16;
    const len = 20 + ((i * 53) % 64);
    ctx.fillStyle = i % 3 ? "rgba(255,205,130,0.5)" : "rgba(255,230,170,0.75)";
    ctx.fillRect(880 - spread / 2 + wobble, y, len, 3);
  }
  // gentle ripple strokes
  ctx.strokeStyle = "rgba(210,230,235,0.28)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 197 + Math.sin(t + i) * 22) % W;
    const y = HORIZON + 30 + ((i * 83) % 250);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 26, y - 4, x + 54, y);
    ctx.stroke();
  }
  // lily pads and reeds in the near corners
  lily(ctx, 1085, 642, 44);
  lily(ctx, 1175, 676, 34);
  lily(ctx, 985, 684, 28);
  reeds(ctx, 1246, 720, t);
  reeds(ctx, 30, 720, t + 2);
}
function lily(ctx, x, y, r) {
  ctx.fillStyle = "#2e6b4f";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.32, 0, 0.25, Math.PI * 2 - 0.25);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f2b8c6";
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y - 6, 7, 0, Math.PI * 2);
  ctx.fill();
}
function reeds(ctx, x, baseY, t) {
  ctx.strokeStyle = "#24513f";
  ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(t * 1.4 + i * 1.3) * 7;
    ctx.beginPath();
    ctx.moveTo(x + i * 15, baseY);
    ctx.quadraticCurveTo(x + i * 17, baseY - 90, x + i * 19 + sway, baseY - 168 - Math.abs(i) * -14);
    ctx.stroke();
    ctx.fillStyle = "#6b4a2f";
    ctx.fillRect(x + i * 19 + sway - 4, baseY - 182, 8, 30);
  }
}
function drawDock(ctx) {
  ctx.fillStyle = "rgba(10,30,40,0.35)";
  ctx.fillRect(DOCK.x + 8, DOCK.y + 58, DOCK.w, 12);
  for (const px of [150, 250, 410]) {
    ctx.fillStyle = "#4a3421";
    ctx.fillRect(px, DOCK.y + 10, 18, 86);
  }
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? "#7a5636" : "#86623e";
    ctx.fillRect(DOCK.x + i * 37, DOCK.y, 35, DOCK.h);
  }
  ctx.fillStyle = "#5d4026";
  ctx.fillRect(DOCK.x, DOCK.y + DOCK.h, DOCK.w, 7);
  // tackle box and bucket of the day's catch
  ctx.fillStyle = "#b3402e";
  roundRect(ctx, 168, DOCK.y - 34, 64, 34, 5);
  ctx.fill();
  ctx.fillStyle = "#8e2f20";
  ctx.fillRect(168, DOCK.y - 34, 64, 9);
  ctx.fillStyle = "#d9c9a3";
  ctx.fillRect(192, DOCK.y - 44, 16, 12);
  ctx.fillStyle = "#3f6d7a";
  ctx.beginPath();
  ctx.moveTo(392, DOCK.y - 42);
  ctx.lineTo(438, DOCK.y - 42);
  ctx.lineTo(430, DOCK.y);
  ctx.lineTo(400, DOCK.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#cfe3e6";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(415, DOCK.y - 42, 22, Math.PI, 0);
  ctx.stroke();
}
function drawAngler(ctx, rodTip, lean) {
  const x = ANGLER.x;
  const y = ANGLER.y;
  ctx.strokeStyle = "#22303c";
  ctx.lineCap = "round";
  // legs and boots
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 62);
  ctx.lineTo(x - 18, y - 4);
  ctx.moveTo(x + 8, y - 62);
  ctx.lineTo(x + 30, y - 4);
  ctx.stroke();
  // coat
  ctx.fillStyle = "#31556b";
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 58);
  ctx.lineTo(x - 16 + lean, y - 138);
  ctx.lineTo(x + 24 + lean, y - 138);
  ctx.lineTo(x + 30, y - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8b04b";
  ctx.fillRect(x - 20, y - 74, 48, 8);
  // head and wide hat
  ctx.fillStyle = "#e8b58c";
  ctx.beginPath();
  ctx.arc(x + 4 + lean, y - 156, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c98f3d";
  ctx.beginPath();
  ctx.ellipse(x + 4 + lean, y - 168, 34, 8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 4 + lean, y - 176, 18, 12, 0, Math.PI, 0);
  ctx.fill();
  // arms to the rod grip
  const grip = { x: x + 52 + lean, y: y - 112 };
  ctx.strokeStyle = "#31556b";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x + 16 + lean, y - 128);
  ctx.lineTo(grip.x, grip.y);
  ctx.moveTo(x + 8 + lean, y - 118);
  ctx.lineTo(grip.x - 16, grip.y + 14);
  ctx.stroke();
  // rod, bending toward its tip
  ctx.strokeStyle = "#3a2a1a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 18);
  ctx.quadraticCurveTo((grip.x + rodTip.x) / 2, Math.min(grip.y, rodTip.y) - 46, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.fillStyle = "#c8a24a";
  ctx.beginPath();
  ctx.arc(grip.x - 4, grip.y + 16, 9, 0, Math.PI * 2);
  ctx.fill();
  return grip;
}
function drawFish(ctx, x, y, size, species, angle, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.lineTo(-size * 0.78, -size * 0.34);
  ctx.lineTo(-size * 0.7, 0);
  ctx.lineTo(-size * 0.78, size * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.55, size * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.1, -size * 0.24);
  ctx.lineTo(size * 0.16, -size * 0.52);
  ctx.lineTo(size * 0.3, -size * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.08, size * 0.16, size * 0.2, size * 0.1, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,40,50,0.45)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(size * 0.22, 0, size * 0.24, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#16242e";
  ctx.beginPath();
  ctx.arc(size * 0.36, -size * 0.08, Math.max(3, size * 0.055), 0, Math.PI * 2);
  ctx.fill();
  if (species.name === "The Ledger Koi") {
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.arc(-size * 0.05, -size * 0.05, size * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = "rgba(13,34,44," + (alpha ?? 0.86) + ")";
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,176,75,0.75)";
  ctx.lineWidth = 2;
  ctx.stroke();
}
function text(ctx, value, x, y, size, color, align, weight) {
  ctx.fillStyle = color || "#f4ead2";
  ctx.font = (weight || "bold") + " " + size + "px Georgia, serif";
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}
