"use strict";
// Dawn Ledger: one sunrise, one dock, one ledger to fill before the day ends.
// Hold to charge a cast, tap when the bobber plunges, then keep the tension
// needle in the green while the fish runs. Sell the haul, buy better gear.
const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const random = makeRng(seedFromUrl());
const DAY_SECONDS = 180;

const game = {
  mode: "ready", // ready | charging | casting | waiting | bite | fight | caught | escaped | over
  overlay: null, // null | "log" | "shop"
  timeLeft: DAY_SECONDS,
  elapsed: 0,
  coins: 24,
  earned: 0,
  baitTier: 0,
  rodTier: 0,
  catches: [],
  soldCount: 0,
  power: 0,
  powerDir: 1,
  castT: 0,
  castFrom: null,
  castTo: null,
  bobber: { x: 760, y: 520 },
  waitT: 0,
  biteAt: 3,
  biteWindow: 0,
  pending: null,
  fight: null,
  message: "Hold SPACE or press and hold to charge your cast.",
  messageT: 0,
  splashes: [],
  shadows: [],
};
for (let i = 0; i < 5; i++) {
  game.shadows.push({ x: 560 + random() * 620, y: 470 + random() * 170, v: 12 + random() * 22, s: 34 + random() * 40 });
}

function rodTipFor(mode, t) {
  if (mode === "charging") return { x: 500 - game.power * 70, y: 300 - game.power * 60 };
  if (mode === "casting") return { x: 560, y: 268 };
  if (mode === "fight") return { x: 540 + Math.sin(t * 9) * 7, y: 300 + Math.cos(t * 11) * 6 };
  return { x: 532, y: 292 + Math.sin(t * 1.6) * 4 };
}
function startCharge() {
  if (game.overlay || game.mode === "over") return;
  if (game.mode === "ready") {
    game.mode = "charging";
    game.power = 0;
    game.powerDir = 1;
  } else if (game.mode === "bite") {
    hookFish();
  } else if (game.mode === "caught" || game.mode === "escaped") {
    game.mode = "ready";
    say("Cast again — the ledger is still open.");
  }
}
function releaseCast() {
  if (game.mode !== "charging") return;
  const sweet = 1 - Math.abs(game.power - 0.78) / 0.78;
  const depth = clamp(game.power * 0.85 + sweet * 0.25, 0, 1);
  game.castFrom = rodTipFor("casting", game.elapsed);
  game.castTo = { x: 590 + depth * 520, y: 486 + depth * 92 };
  game.castDepth = depth;
  game.castT = 0;
  game.mode = "casting";
  say(depth > 0.82 ? "A long cast into the deep gold water…" : "The bobber settles. Watch it closely…");
}
function landCast() {
  game.bobber = { x: game.castTo.x, y: game.castTo.y };
  game.mode = "waiting";
  game.waitT = 0;
  game.biteAt = 1.6 + random() * 3.4 - BAITS[game.baitTier].luck * 2;
  game.pending = rollCatch(random, game.castDepth, BAITS[game.baitTier].luck);
  splash(game.bobber.x, game.bobber.y, 16);
  blip(520, 0.08, "sine");
}
function hookFish() {
  game.mode = "fight";
  game.fight = {
    distance: 42 + game.castDepth * 38,
    tension: 0.45,
    danger: 0,
    runDir: random() < 0.5 ? -1 : 1,
    runT: 0,
    fishX: game.bobber.x,
    fishY: game.bobber.y,
    holding: false,
  };
  say("Hooked! Hold to reel — keep the needle in the green.");
  splash(game.bobber.x, game.bobber.y, 26);
  blip(760, 0.12, "triangle");
}
function landFish() {
  const caught = game.pending;
  game.catches.push(caught);
  game.mode = "caught";
  game.fight = null;
  say("Counted in the ledger: " + caught.species.name + ", " + caught.weightKg.toFixed(2) + " kg.");
  blip(980, 0.18, "triangle");
}
function loseFish(why) {
  game.mode = "escaped";
  game.fight = null;
  game.pending = null;
  say(why);
  blip(220, 0.2, "sawtooth");
}
function say(message) {
  game.message = message;
  game.messageT = 6;
}
function splash(x, y, count) {
  for (let i = 0; i < count; i++) {
    game.splashes.push({
      x, y,
      vx: (random() - 0.5) * 190,
      vy: -60 - random() * 170,
      life: 0.55 + random() * 0.4,
    });
  }
}
let audio = null;
function blip(freq, seconds, type) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  } catch (err) { /* sound is a garnish, never a requirement */ }
}
function sellAll() {
  if (!game.catches.length) { say("The bucket is empty — catch something first."); return; }
  const total = game.catches.reduce((sum, c) => sum + c.price, 0);
  game.coins += total;
  game.earned += total;
  game.soldCount += game.catches.length;
  game.catches = [];
  say("Sold the haul for " + total + " coins. The day is paying off.");
  blip(1180, 0.16, "triangle");
}
function buy(kind) {
  const tiers = kind === "bait" ? BAITS : RODS;
  const tierKey = kind === "bait" ? "baitTier" : "rodTier";
  const next = tiers[game[tierKey] + 1];
  if (!next) { say("Already the finest " + kind + " on the dock."); return; }
  if (game.coins < next.cost) { say(next.name + " costs " + next.cost + " coins — sell more fish."); return; }
  game.coins -= next.cost;
  game[tierKey] += 1;
  say("Bought " + next.name + ". The rare ones just got closer.");
  blip(880, 0.14, "triangle");
}
function update(dt) {
  game.elapsed += dt;
  if (game.messageT > 0) game.messageT -= dt;
  for (const s of game.shadows) {
    s.x += s.v * dt;
    if (s.x > 1260) { s.x = 500; s.y = 470 + random() * 170; }
  }
  game.splashes = game.splashes.filter((p) => (p.life -= dt) > 0);
  for (const p of game.splashes) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  if (game.mode === "over" || game.overlay) return;
  if (shotFromUrl()) return; // deterministic screenshot scenes hold their pose
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.mode = "over";
    game.overlay = "log";
    say("The sun is up. Here is what the day was worth.");
    return;
  }
  if (game.mode === "charging") {
    game.power += game.powerDir * dt * 0.85;
    if (game.power >= 1) { game.power = 1; game.powerDir = -1; }
    if (game.power <= 0) { game.power = 0; game.powerDir = 1; }
  } else if (game.mode === "casting") {
    game.castT += dt / 0.85;
    if (game.castT >= 1) landCast();
  } else if (game.mode === "waiting") {
    game.waitT += dt;
    if (game.waitT >= game.biteAt) {
      game.mode = "bite";
      game.biteWindow = 0.85;
      say("Now! Tap SPACE or click to set the hook!");
      splash(game.bobber.x, game.bobber.y, 20);
      blip(660, 0.1, "square");
    }
  } else if (game.mode === "bite") {
    game.biteWindow -= dt;
    if (game.biteWindow <= 0) loseFish("Too slow — the bobber drifts, empty.");
  } else if (game.mode === "fight" && game.fight) {
    updateFight(dt);
  }
}
function updateFight(dt) {
  const f = game.fight;
  const strength = RODS[game.rodTier].strength;
  f.runT -= dt;
  if (f.runT <= 0) {
    f.runDir = random() < 0.5 ? -1 : 1;
    f.runT = 0.8 + random() * 1.1;
  }
  const pull = game.pending.fight * (f.runDir > 0 ? 1.15 : 0.8);
  f.tension += ((f.holding ? 0.62 * strength : -0.5) + (pull - 0.9) * 0.34) * dt;
  f.tension = clamp(f.tension, 0, 1.08);
  const inGreen = f.tension > 0.34 && f.tension < 0.78;
  if (inGreen && f.holding) f.distance -= (7.5 * strength) * dt;
  else if (f.tension >= 0.78) f.distance += 2.2 * dt;
  else if (!f.holding) f.distance += 1.1 * dt;
  if (f.tension >= 1) f.danger += dt;
  else if (f.tension <= 0.04) f.danger += dt * 0.7;
  else f.danger = Math.max(0, f.danger - dt * 1.6);
  f.fishX = clamp(f.fishX + f.runDir * (46 + game.pending.fight * 34) * dt, 520, 1190);
  f.fishY = 500 + Math.sin(game.elapsed * 5.2) * 26 + f.distance * 0.55;
  if (random() < dt * 7) splash(f.fishX, f.fishY + 16, 5);
  if (f.danger > 0.85) loseFish("The line sings, snaps — that one keeps the lake.");
  else if (f.distance <= 4) landFish();
}
function draw() {
  const t = game.elapsed;
  drawSky(ctx, t);
  drawMountains(ctx);
  drawSun(ctx);
  drawLake(ctx, t);
  drawShadows(t);
  drawDock(ctx);
  const tip = rodTipFor(game.mode, t);
  drawAngler(ctx, tip, game.mode === "fight" ? -8 : game.mode === "charging" ? -game.power * 10 : 0);
  drawLineAndBobber(tip, t);
  drawSplashes();
  drawHud();
  drawPrompt();
  if (game.mode === "charging") { drawPowerBar(); drawCastPanel(); }
  if (game.mode === "fight") drawTensionMeter();
  if (game.mode === "caught" && game.pending) drawCatchCard();
  if (game.overlay === "log") drawLedger();
  if (game.overlay === "shop") drawShop();
  if (game.mode === "ready" && !game.overlay && game.catches.length === 0 && game.soldCount === 0) drawTitle();
}
function drawShadows(t) {
  ctx.fillStyle = "rgba(16,44,58,0.24)";
  for (const s of game.shadows) {
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + Math.sin(t * 2 + s.x) * 3, s.s, s.s * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s.x - s.s, s.y);
    ctx.lineTo(s.x - s.s - 18, s.y - 11);
    ctx.lineTo(s.x - s.s - 18, s.y + 11);
    ctx.closePath();
    ctx.fill();
  }
}
function drawLineAndBobber(tip, t) {
  ctx.strokeStyle = "rgba(250,244,220,0.92)";
  ctx.lineWidth = 2.2;
  if (game.mode === "casting") {
    const p = game.castT;
    const x = lerp(game.castFrom.x, game.castTo.x, p);
    const y = lerp(game.castFrom.y, game.castTo.y, p) - Math.sin(p * Math.PI) * 190;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) - 60, x, y);
    ctx.stroke();
    bobberAt(x, y);
    return;
  }
  if (game.mode === "fight" && game.fight) {
    const f = game.fight;
    const leap = Math.max(0, Math.sin(t * 5.2)) * 54;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(f.fishX, f.fishY - leap);
    ctx.stroke();
    drawFish(ctx, f.fishX, f.fishY - leap, 118, game.pending.species, Math.sin(t * 5.2) * -0.42, f.runDir < 0);
    ripples(f.fishX, f.fishY + 22, t, 3);
    return;
  }
  if (["waiting", "bite"].includes(game.mode)) {
    const dip = game.mode === "bite" ? 13 + Math.sin(t * 26) * 4 : Math.sin(t * 2.6) * 3;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + game.bobber.x) / 2, tip.y + 120, game.bobber.x, game.bobber.y + dip);
    ctx.stroke();
    ripples(game.bobber.x, game.bobber.y + 6, t, game.mode === "bite" ? 4 : 2);
    bobberAt(game.bobber.x, game.bobber.y + dip);
    if (game.mode === "bite") {
      text(ctx, "!", game.bobber.x, game.bobber.y - 58, 54, "#ffd166", "center");
    }
    return;
  }
  if (game.mode === "charging") {
    const targetX = 590 + game.power * 520;
    const targetY = 486 + game.power * 92;
    ctx.setLineDash([7, 8]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + targetX) / 2, tip.y - 190, targetX, targetY);
    ctx.stroke();
    ctx.setLineDash([]);
    ripples(targetX, targetY + 6, t, 3);
    bobberAt(targetX, targetY);
    return;
  }
  // resting line, lure dangling over the water
  const lureX = tip.x + 66;
  const lureY = tip.y + 128 + Math.sin(t * 1.8) * 6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(lureX, lureY);
  ctx.stroke();
  bobberAt(lureX, lureY);
}
function bobberAt(x, y) {
  ctx.fillStyle = "#f4ead2";
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c8102e";
  ctx.beginPath();
  ctx.arc(x, y, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 2, y - 22, 4, 13);
}
function ripples(x, y, t, rings) {
  ctx.strokeStyle = "rgba(230,245,245,0.65)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < rings; i++) {
    const r = 18 + ((t * 34 + i * 22) % 58);
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}
function drawSplashes() {
  ctx.fillStyle = "rgba(235,248,250,0.9)";
  for (const p of game.splashes) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
function clockText() {
  const left = Math.max(0, Math.ceil(game.timeLeft));
  return Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
}
function drawHud() {
  panel(ctx, 22, 18, 1236, 62, 0.78);
  text(ctx, "DAWN LEDGER", 44, 50, 30, "#ffd166");
  text(ctx, "Day left  " + clockText(), 310, 50, 25);
  const counted = game.catches.length + game.soldCount;
  text(ctx, "Catch counted  " + counted, 520, 50, 25);
  text(ctx, "In bucket  " + game.catches.length, 775, 50, 25);
  text(ctx, "Coins  " + game.coins, 955, 50, 25, "#ffd166");
  text(ctx, "L log · S shop", 1165, 50, 18, "#bcd3d8", "center", "normal");
}
function drawTitle() {
  panel(ctx, 690, 118, 520, 238, 0.82);
  text(ctx, "DAWN LEDGER", 950, 162, 46, "#ffd166", "center");
  text(ctx, "One sunrise. Eight species. Fill the ledger.", 950, 204, 21, "#f4ead2", "center", "normal");
  const lines = [
    "Hold SPACE / mouse — charge the cast (gold zone = deep)",
    "Tap when the bobber plunges — set the hook",
    "Hold to reel, ease off — keep tension in the green",
    "L — catch log & album      S — dockside shop",
  ];
  lines.forEach((line, i) => text(ctx, line, 950, 246 + i * 28, 19, "#d7e6e4", "center", "normal"));
}
function drawCastPanel() {
  panel(ctx, 724, 104, 512, 168, 0.84);
  text(ctx, "DAWN LEDGER", 980, 140, 40, "#ffd166", "center");
  text(ctx, "One sunrise. Eight species. Fill the ledger.", 980, 180, 20, "#f4ead2", "center", "normal");
  text(ctx, "Hold to charge · tap on the plunge · reel in the green", 980, 214, 18, "#d7e6e4", "center", "normal");
  text(ctx, "L catch log & album   ·   S dockside shop", 980, 244, 18, "#bcd3d8", "center", "normal");
}
function drawPrompt() {
  if (game.overlay) return;
  panel(ctx, 300, 652, 680, 48, 0.8);
  text(ctx, game.message, 640, 677, 21, "#f4ead2", "center", "normal");
}
function drawPowerBar() {
  panel(ctx, 390, 560, 500, 74, 0.88);
  text(ctx, "CAST POWER — release in the gold", 640, 582, 19, "#ffd166", "center");
  ctx.fillStyle = "#24404e";
  roundRect(ctx, 420, 600, 440, 18, 9);
  ctx.fill();
  ctx.fillStyle = "#3f7d5a";
  ctx.fillRect(420 + 440 * 0.58, 600, 440 * 0.2, 18);
  ctx.fillStyle = "#e8b04b";
  ctx.fillRect(420 + 440 * 0.72, 600, 440 * 0.13, 18);
  ctx.fillStyle = "#f4ead2";
  ctx.fillRect(420 + 440 * game.power - 3, 594, 6, 30);
}
function drawTensionMeter() {
  const f = game.fight;
  panel(ctx, 360, 548, 560, 92, 0.9);
  text(ctx, game.pending.species.name + " on the line!   " + f.distance.toFixed(0) + " m to the dock", 640, 572, 22, "#ffd166", "center");
  ctx.fillStyle = "#24404e";
  roundRect(ctx, 400, 592, 480, 20, 10);
  ctx.fill();
  ctx.fillStyle = "#3f9d63";
  ctx.fillRect(400 + 480 * 0.34, 592, 480 * 0.44, 20);
  ctx.fillStyle = "#c8102e";
  ctx.fillRect(400 + 480 * 0.9, 592, 480 * 0.1, 20);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(400 + 480 * clamp(f.tension, 0, 1) - 3, 586, 6, 32);
  text(ctx, "TENSION — hold to reel, release to ease", 640, 628, 17, "#d7e6e4", "center", "normal");
}
function drawCatchCard() {
  const c = game.pending;
  panel(ctx, 760, 150, 440, 300, 0.92);
  text(ctx, "CAUGHT & COUNTED", 980, 188, 24, "#ffd166", "center");
  drawFish(ctx, 980, 268, 190, c.species, -0.08, false);
  text(ctx, c.species.name, 980, 348, 34, "#f4ead2", "center");
  text(ctx, c.species.rarity + "  ·  " + c.weightKg.toFixed(2) + " kg  ·  sells for " + c.price + " coins", 980, 388, 20, "#d7e6e4", "center", "normal");
  text(ctx, "Tap SPACE to cast again · L log · S shop", 980, 424, 18, "#bcd3d8", "center", "normal");
}
function ledgerRows() {
  return game.catches;
}
function drawLedger() {
  panel(ctx, 470, 104, 760, 540, 0.94);
  text(ctx, game.mode === "over" ? "THE DAY'S LEDGER" : "CATCH LOG & SPECIES ALBUM", 850, 142, 32, "#ffd166", "center");
  const rows = ledgerRows();
  if (!rows.length) text(ctx, "No fish in the bucket yet — the page is blank.", 850, 220, 22, "#d7e6e4", "center", "normal");
  rows.slice(-7).forEach((c, i) => {
    const y = 196 + i * 44;
    drawFish(ctx, 545, y, 62, c.species, 0, false);
    text(ctx, c.species.name, 610, y, 23);
    text(ctx, c.species.rarity, 850, y, 19, "#bcd3d8", "center", "normal");
    text(ctx, c.weightKg.toFixed(2) + " kg", 985, y, 21, "#f4ead2", "center");
    text(ctx, c.price + " coins", 1120, y, 21, "#ffd166", "center");
  });
  const bucketValue = rows.reduce((sum, c) => sum + c.price, 0);
  const best = rows.reduce((top, c) => (!top || c.weightKg > top.weightKg ? c : top), null);
  ctx.strokeStyle = "rgba(232,176,75,0.6)";
  ctx.beginPath();
  ctx.moveTo(520, 512);
  ctx.lineTo(1180, 512);
  ctx.stroke();
  text(ctx, "Bucket worth " + bucketValue + " coins", 560, 540, 23, "#ffd166");
  text(ctx, "Earned today " + game.earned + " · Coins " + game.coins, 1140, 540, 21, "#f4ead2", "right");
  text(ctx, best ? "Best catch: " + best.species.name + " · " + best.weightKg.toFixed(2) + " kg" : "Best catch: —", 850, 572, 20, "#d7e6e4", "center", "normal");
  text(ctx, game.mode === "over" ? "Press R to fish another dawn" : "Press L or Esc to return to the water", 850, 610, 19, "#bcd3d8", "center", "normal");
  drawAlbumStrip();
}
function drawAlbumStrip() {
  const seen = new Set(game.catches.map((c) => c.species.name));
  text(ctx, "Album " + seen.size + " / " + SPECIES.length, 560, 478, 19, "#bcd3d8");
  SPECIES.forEach((species, i) => {
    const x = 700 + i * 58;
    ctx.globalAlpha = seen.has(species.name) ? 1 : 0.28;
    drawFish(ctx, x, 478, 52, species, 0, false);
    ctx.globalAlpha = 1;
  });
}
function drawShop() {
  panel(ctx, 470, 104, 760, 540, 0.94);
  text(ctx, "DOCKSIDE SHOP", 850, 142, 34, "#ffd166", "center");
  text(ctx, "Sell the day's haul, then buy your way to rarer water.", 850, 182, 20, "#d7e6e4", "center", "normal");
  const bucketValue = game.catches.reduce((sum, c) => sum + c.price, 0);
  shopRow(232, "Sell bucket (" + game.catches.length + " fish)", "What the day was worth so far", bucketValue + " coins", "Enter");
  const nextBait = BAITS[game.baitTier + 1];
  shopRow(330, nextBait ? nextBait.name : BAITS[game.baitTier].name + " (finest)", "Bait — rarer species bite more often", nextBait ? nextBait.cost + " coins" : "owned", "1");
  const nextRod = RODS[game.rodTier + 1];
  shopRow(428, nextRod ? nextRod.name : RODS[game.rodTier].name + " (finest)", "Rod — reel faster, tension forgives more", nextRod ? nextRod.cost + " coins" : "owned", "2");
  text(ctx, "Coins " + game.coins + "   ·   Earned today " + game.earned + "   ·   Sold " + game.soldCount + " fish", 850, 540, 23, "#ffd166", "center");
  text(ctx, "Press S or Esc to return to the water", 850, 600, 19, "#bcd3d8", "center", "normal");
}
function shopRow(y, title, detail, price, key) {
  ctx.fillStyle = "rgba(255,244,214,0.08)";
  roundRect(ctx, 520, y - 38, 660, 76, 12);
  ctx.fill();
  text(ctx, "[" + key + "]  " + title, 545, y - 14, 25);
  text(ctx, detail, 545, y + 18, 18, "#bcd3d8", "left", "normal");
  text(ctx, price, 1155, y, 24, "#ffd166", "right");
}
function presetShot(shot) {
  if (shot === "cast") {
    game.mode = "charging";
    game.power = 0.78;
    game.timeLeft = 164;
    game.catches = [
      { species: SPECIES[1], weightKg: 0.84, price: 22, fight: 1 },
      { species: SPECIES[3], weightKg: 2.31, price: 88, fight: 1.2 },
    ];
    say("Release in the gold — deep water holds rarer fish.");
  } else if (shot === "fight") {
    game.pending = { species: SPECIES[4], weightKg: 1.86, price: 134, fight: 1.35 };
    game.castDepth = 0.8;
    game.bobber = { x: 930, y: 548 };
    game.catches = [
      { species: SPECIES[1], weightKg: 0.84, price: 22, fight: 1 },
      { species: SPECIES[2], weightKg: 1.72, price: 58, fight: 1.1 },
      { species: SPECIES[3], weightKg: 2.31, price: 88, fight: 1.2 },
    ];
    game.timeLeft = 121;
    hookFish();
    game.fight.distance = 23;
    game.fight.tension = 0.56;
    game.fight.fishX = 930;
    game.fight.fishY = 536;
    game.elapsed = 2.4;
  } else if (shot === "log") {
    game.catches = [
      { species: SPECIES[1], weightKg: 0.84, price: 22, fight: 1 },
      { species: SPECIES[2], weightKg: 1.72, price: 58, fight: 1.1 },
      { species: SPECIES[4], weightKg: 1.86, price: 134, fight: 1.35 },
      { species: SPECIES[3], weightKg: 2.31, price: 88, fight: 1.2 },
      { species: SPECIES[5], weightKg: 3.94, price: 331, fight: 1.5 },
      { species: SPECIES[6], weightKg: 5.62, price: 843, fight: 1.7 },
    ];
    game.coins = 186;
    game.earned = 240;
    game.soldCount = 4;
    game.timeLeft = 58;
    game.overlay = "log";
  }
}
function pressDown() {
  if (game.overlay) return;
  if (game.mode === "fight" && game.fight) game.fight.holding = true;
  else startCharge();
}
function pressUp() {
  if (game.mode === "fight" && game.fight) game.fight.holding = false;
  else releaseCast();
}
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === " " || key === "enter") {
    event.preventDefault();
    if (game.overlay === "shop" && key === "enter") sellAll();
    else pressDown();
  } else if (key === "l") {
    game.overlay = game.overlay === "log" ? null : "log";
  } else if (key === "s") {
    game.overlay = game.overlay === "shop" ? null : "shop";
  } else if (key === "escape") {
    game.overlay = null;
  } else if (key === "1" && game.overlay === "shop") buy("bait");
  else if (key === "2" && game.overlay === "shop") buy("rod");
  else if (key === "r" && game.mode === "over") location.reload();
});
window.addEventListener("keyup", (event) => {
  if (event.key === " ") pressUp();
});
canvas.addEventListener("pointerdown", pressDown);
window.addEventListener("pointerup", pressUp);
presetShot(shotFromUrl());
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
