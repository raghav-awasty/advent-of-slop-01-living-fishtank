// Drawing the tank on a canvas. Everything is generated: no images.
import { FLOOR, H, SURFACE, TV, W, adult, setTankSize, manager, shows, type Fish, type FishRecord, type Tank } from './sim';
import { tvReady, tvVideo } from './tv';

interface Pebble { x: number; y: number; r: number; c: string }
interface Blob { x: number; y: number; r: number; at: number }
interface Plant { x: number; h: number; hue: number; phase: number; blades: number }

let seed = 7;
const srand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

let pebbles: Pebble[] = [];
let algaeBlobs: Blob[] = [];
let plants: Plant[] = [];
let sceneryFor = '';
/** Gravel, algae spots and plants, laid out for the tank's current size. */
function scenery(): void {
  const key = `${Math.round(W)}x${Math.round(H)}`;
  if (key === sceneryFor) return;
  sceneryFor = key;
  seed = 7;
  pebbles = [];
  for (let i = 0; i < W * 0.45; i++) {
    const l = 35 + srand() * 40;
    pebbles.push({ x: srand() * W, y: FLOOR + 4 + srand() * (H - FLOOR - 8), r: 2 + srand() * 5, c: `hsl(${20 + srand() * 30} ${20 + srand() * 30}% ${l}%)` });
  }
  pebbles.sort((a, b) => a.y - b.y);
  algaeBlobs = [];
  for (let i = 0; i < (W * H) / 4300; i++) algaeBlobs.push({ x: srand() * W, y: SURFACE + srand() * (FLOOR - SURFACE), r: 20 + srand() * 70, at: srand() });
  const tall = Math.min(1.4, (FLOOR - SURFACE) / 500);
  plants = [
    { x: TV.x + TV.w + 30, h: 230, hue: 120, phase: 0, blades: 5 }, { x: TV.x + TV.w + 95, h: 160, hue: 100, phase: 1, blades: 4 },
    { x: W * 0.62, h: 260, hue: 140, phase: 2, blades: 6 }, { x: W - 70, h: 200, hue: 110, phase: 3, blades: 5 },
    { x: W * 0.5, h: 120, hue: 90, phase: 4, blades: 3 },
  ].map((p) => ({ ...p, h: p.h * tall }));
}
const bubbles: { x: number; y: number; r: number; v: number }[] = [];

export interface View { scale: number; ox: number; oy: number }

export function viewFor(canvas: HTMLCanvasElement, top: number, bottom: number): View {
  // The tank fills the window: pick a scale so fish stay a sensible size, then take the window's shape.
  const cw = canvas.clientWidth;
  const ch = Math.max(200, canvas.clientHeight - top - bottom);
  const scale = Math.max(0.5, Math.min(1.8, Math.min(cw / 900, ch / 560)));
  setTankSize(cw / scale, ch / scale);
  return { scale, ox: 0, oy: top };
}

export function toTank(v: View, px: number, py: number): { x: number; y: number } {
  return { x: (px - v.ox) / v.scale, y: (py - v.oy) / v.scale };
}

export function fishAt(tank: Tank, x: number, y: number): Fish | undefined {
  let best: Fish | undefined;
  let bestD = Infinity;
  for (const f of tank.fish) {
    const size = 26 * f.g.len * (adult(f) ? 1 : 0.5);
    const d = Math.hypot((f.x - x) / 1.3, f.y - y);
    if (d < size + 12 && d < bestD) { best = f; bestD = d; }
  }
  return best;
}

function nightness(now: number): number {
  const d = new Date(now);
  const h = d.getHours() + d.getMinutes() / 60;
  // 0 in the day, 1 at night, with an hour of dusk and dawn.
  if (h >= 7.5 && h < 19.5) return 0;
  if (h >= 20.5 || h < 6.5) return 1;
  return h < 12 ? 7.5 - h : h - 19.5;
}

export function draw(ctx: CanvasRenderingContext2D, tank: Tank, v: View, t: number, selected: Fish | undefined): void {
  const c = ctx.canvas;
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const night = nightness(tank.now);

  // The room around the tank.
  const room = ctx.createLinearGradient(0, 0, 0, c.clientHeight);
  room.addColorStop(0, night > 0.5 ? '#14121c' : '#3a3346');
  room.addColorStop(1, night > 0.5 ? '#0b0a10' : '#221e2b');
  ctx.fillStyle = room;
  ctx.fillRect(0, 0, c.clientWidth, c.clientHeight);

  scenery();
  ctx.save();
  ctx.translate(v.ox, v.oy);
  ctx.scale(v.scale, v.scale);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  // Water.
  const water = ctx.createLinearGradient(0, SURFACE, 0, H);
  water.addColorStop(0, mixColor('#5fc7e6', '#123456', night));
  water.addColorStop(1, mixColor('#14648c', '#06142b', night));
  ctx.fillStyle = mixColor('#c9eef8', '#1b2333', night);
  ctx.fillRect(0, 0, W, SURFACE);
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // Surface wave.
  ctx.beginPath();
  ctx.moveTo(0, SURFACE);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, SURFACE + Math.sin(x / 40 + t * 1.5) * 2.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Light rays in the day, a moon patch at night.
  if (night < 1) {
    ctx.globalAlpha = 0.09 * (1 - night);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < Math.ceil(W / 170); i++) {
      const x = 80 + i * 170 + Math.sin(t * 0.3 + i) * 30;
      ctx.beginPath();
      ctx.moveTo(x, SURFACE);
      ctx.lineTo(x + 50, SURFACE);
      ctx.lineTo(x + 140, FLOOR);
      ctx.lineTo(x + 40, FLOOR);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (night > 0) {
    const moon = ctx.createRadialGradient(W * 0.75, 120, 10, W * 0.75, 120, 260);
    moon.addColorStop(0, `rgba(190,210,255,${0.18 * night})`);
    moon.addColorStop(1, 'rgba(190,210,255,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, W, H);
  }

  drawPlants(ctx, t, -1);
  drawCastle(ctx, tank);
  drawTV(ctx, tank, t);
  drawFilter(ctx, tank, t);

  // Gravel.
  ctx.fillStyle = '#6e5a43';
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
  for (const p of pebbles) {
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * 1.3, p.r, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eggs.
  for (const e of tank.eggs) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(255,240,200,0.8)';
      ctx.beginPath();
      ctx.arc(e.x + (i % 3) * 5 - 5, e.y - Math.floor(i / 3) * 5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(40,30,20,0.7)';
      ctx.beginPath();
      ctx.arc(e.x + (i % 3) * 5 - 5, e.y - Math.floor(i / 3) * 5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Food.
  ctx.fillStyle = '#e8822f';
  for (const fl of tank.food) {
    ctx.save();
    ctx.translate(fl.x, fl.y);
    ctx.rotate(fl.age + fl.drift);
    ctx.fillRect(-3, -2, 6, 4);
    ctx.restore();
  }

  // Fish, small ones last so they are not hidden.
  const boss = manager(tank);
  const order = [...tank.fish].sort((a, b) => b.g.len * (adult(b) ? 1 : 0.5) - a.g.len * (adult(a) ? 1 : 0.5));
  for (const f of order) drawFish(ctx, tank, f, f === boss, t, f === selected);

  drawPlants(ctx, t, 1);

  // Murk and filter bubbles.
  ctx.fillStyle = `rgba(95,105,35,${tank.dirt * 0.6})`;
  ctx.fillRect(0, SURFACE, W, H - SURFACE);
  if (night > 0) {
    ctx.fillStyle = `rgba(5,8,25,${night * 0.35})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Algae on the glass.
  for (const b of algaeBlobs) {
    if (tank.algae <= b.at * 0.95) continue;
    const a = Math.min(1, (tank.algae - b.at * 0.95) * 4) * 0.55;
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, `rgba(60,120,30,${a})`);
    g.addColorStop(1, 'rgba(60,120,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  }

  // Party: confetti and a banner.
  if (tank.partyUntil > tank.now) drawParty(ctx, tank, t);

  // Speech bubbles on top of everything.
  for (const f of tank.fish) if (f.thoughtT > 0 && f.thought) bubble(ctx, f);

  // Lid along the top edge: it tips open when the fish have been working on it.
  ctx.save();
  const ajar = (1 - tank.lid) * 0.5 + tank.plan * 0.6;
  ctx.translate(W, 0);
  ctx.rotate(-Math.min(0.05, ajar * 0.05));
  ctx.fillStyle = '#1d1d22';
  ctx.fillRect(-W - 10, -6, W + 20, 14);
  ctx.fillStyle = '#34343c';
  ctx.fillRect(-W - 10, 4, W + 20, 3);
  ctx.restore();

  ctx.restore();

  // A glint on the glass.
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 20); ctx.lineTo(30, H - 20);
  ctx.stroke();

  ctx.restore();
}

const confetti: { x: number; y: number; vy: number; c: string; r: number; s: number }[] = [];
function drawParty(ctx: CanvasRenderingContext2D, tank: Tank, t: number): void {
  if (confetti.length < 140 && Math.random() < 0.8) {
    confetti.push({ x: Math.random() * W, y: SURFACE, vy: 18 + Math.random() * 25, c: `hsl(${Math.random() * 360} 90% 60%)`, r: Math.random() * 6, s: 2 + Math.random() * 3 });
  }
  for (const c of [...confetti]) {
    c.y += c.vy / 60;
    c.x += Math.sin(c.y / 20 + c.r) * 0.6;
    if (c.y > FLOOR) { confetti.splice(confetti.indexOf(c), 1); continue; }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.y / 10 + c.r);
    ctx.fillStyle = c.c;
    ctx.fillRect(-c.s, -c.s / 2, c.s * 2, c.s);
    ctx.restore();
  }
  const december = new Date(tank.now).getMonth() === 11;
  const text = december ? '🎄 HAPPY HOLIDAYS FROM FISH & CO. 🎄' : '🎉 OFFICE PARTY 🎉';
  ctx.font = 'bold 18px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 30;
  ctx.fillStyle = 'rgba(184,35,47,0.92)';
  const y = SURFACE + 8 + Math.sin(t * 2) * 2;
  ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y, w, 28, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, y + 14);
  ctx.textBaseline = 'alphabetic';
}

function mixColor(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

function drawPlants(ctx: CanvasRenderingContext2D, t: number, layer: number): void {
  for (const [i, p] of plants.entries()) {
    if ((i % 2 === 0 ? -1 : 1) !== layer) continue;
    for (let b = 0; b < p.blades; b++) {
      const bx = p.x + (b - p.blades / 2) * 9;
      const h = p.h * (0.7 + ((b * 37) % 10) / 30);
      const sway = Math.sin(t * 0.8 + p.phase + b) * 22;
      ctx.strokeStyle = `hsl(${p.hue + b * 6} 55% ${28 + b * 3}%)`;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, FLOOR + 6);
      ctx.bezierCurveTo(bx + sway * 0.3, FLOOR - h * 0.4, bx - sway * 0.5, FLOOR - h * 0.7, bx + sway, FLOOR - h);
      ctx.stroke();
    }
  }
}

function drawCastle(ctx: CanvasRenderingContext2D, tank: Tank): void {
  const x = Math.max(TV.x + TV.w + 160, W - 270);
  const y = FLOOR + 4;
  ctx.fillStyle = '#8d8a9a';
  ctx.fillRect(x, y - 110, 120, 110);
  ctx.fillRect(x - 20, y - 150, 45, 150);
  ctx.fillRect(x + 95, y - 140, 45, 140);
  ctx.fillStyle = '#76738a';
  for (let i = 0; i < 3; i++) { ctx.fillRect(x - 20 + i * 17, y - 162, 11, 12); ctx.fillRect(x + 95 + i * 17, y - 152, 11, 12); }
  ctx.fillStyle = '#1c1830';
  ctx.beginPath();
  ctx.arc(x + 60, y - 30, 22, Math.PI, 0);
  ctx.fillRect(x + 38, y - 30, 44, 30);
  ctx.fill();
  ctx.fillRect(x - 5, y - 120, 12, 18);
  ctx.fillRect(x + 112, y - 110, 12, 18);
  // The escape diagram, pinned up once the plan is serious.
  if (tank.plan >= 0.25) {
    ctx.save();
    ctx.translate(x + 30, y - 95);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#f3ecd2';
    ctx.fillRect(0, 0, 58, 40);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(6, 22, 46, 14);
    ctx.beginPath();
    ctx.moveTo(14, 30); ctx.quadraticCurveTo(28, -6, 48, 6);
    ctx.stroke();
    ctx.fillStyle = '#c33';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('X', 46, 12);
    ctx.restore();
  }
}

function drawFilter(ctx: CanvasRenderingContext2D, tank: Tank, t: number): void {
  const x = W - 90;
  ctx.fillStyle = '#2c2f38';
  ctx.fillRect(x, 0, 60, 120);
  ctx.fillStyle = tank.filter > 0.3 ? '#39d16a' : tank.filter > 0.1 ? '#e2ab2f' : '#d23a3a';
  ctx.beginPath();
  ctx.arc(x + 30, 20, 4 + (tank.filter < 0.1 ? Math.sin(t * 8) * 1.5 : 0), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#23252c';
  ctx.fillRect(x + 22, 120, 16, FLOOR - 140);
  // Bubbles, fewer as the filter clogs.
  if (Math.random() < tank.filter * 0.5) bubbles.push({ x: x + 30 + (Math.random() - 0.5) * 6, y: FLOOR - 20, r: 2 + Math.random() * 4, v: 50 + Math.random() * 40 });
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.2;
  for (const b of [...bubbles]) {
    b.y -= b.v / 60;
    b.x += Math.sin(b.y / 15) * 0.4 - 0.15;
    if (b.y < SURFACE) { bubbles.splice(bubbles.indexOf(b), 1); continue; }
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawTV(ctx: CanvasRenderingContext2D, tank: Tank, t: number): void {
  const { x, y, w, h } = TV;
  // Antenna and legs.
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 - 30, y - 35);
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + 25, y - 40);
  ctx.moveTo(x + 20, y + h); ctx.lineTo(x + 14, FLOOR + 8);
  ctx.moveTo(x + w - 20, y + h); ctx.lineTo(x + w - 14, FLOOR + 8);
  ctx.stroke();
  ctx.fillStyle = '#5b3b23';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  const sx = x + 12;
  const sy = y + 12;
  const sw = w - 46;
  const sh = h - 24;
  ctx.fillStyle = '#d9c7a0';
  ctx.beginPath(); ctx.arc(x + w - 17, y + 30, 6, 0, Math.PI * 2); ctx.arc(x + w - 17, y + 55, 6, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  roundRect(ctx, sx, sy, sw, sh, 8);
  ctx.clip();
  if (!tank.tvOn) {
    ctx.fillStyle = '#111';
    ctx.fillRect(sx, sy, sw, sh);
  } else if (tvReady()) {
    // Real footage, cropped to fill the screen, with a little CRT warmth.
    const v = tvVideo();
    const k = Math.max(sw / v.videoWidth, sh / v.videoHeight);
    const vw = v.videoWidth * k;
    const vh = v.videoHeight * k;
    ctx.drawImage(v, sx + (sw - vw) / 2, sy + (sh - vh) / 2, vw, vh);
    ctx.fillStyle = 'rgba(255,220,160,0.06)';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let yy = sy; yy < sy + sh; yy += 3) ctx.fillRect(sx, yy, sw, 1);
    const show = shows[tank.channel]!;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(sx, sy + sh - 15, sw, 15);
    ctx.fillStyle = show.colors[0];
    ctx.fillRect(sx, sy + sh - 15, 3, 15);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(show.title.toUpperCase(), sx + 6, sy + sh - 4.5, sw - 10);
  } else {
    const show = shows[tank.channel]!;
    const [a, b] = show.colors;
    ctx.fillStyle = b;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = a;
    const cx = sx + sw / 2;
    const cy = sy + sh / 2;
    // A tiny episode for each show.
    switch (show.id) {
      case 'escape': {
        const px = sx + ((t * 25) % (sw + 20)) - 10;
        ctx.beginPath(); ctx.ellipse(px, cy + Math.sin(t * 4) * 8, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(sx + sw - 12, sy + sh - 10, 7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'kelp': {
        ctx.fillStyle = '#5a3';
        for (let i = 0; i < 4; i++) ctx.fillRect(sx + 10 + i * 18, sy + sh - 18 - Math.abs(Math.sin(t + i)) * 10, 6, 30);
        ctx.fillStyle = '#fff';
        ctx.fillRect(cx - 6, sy + 6, 12, 10);
        ctx.beginPath(); ctx.ellipse(cx, cy + 6, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'synergy': {
        ctx.fillStyle = '#fff';
        ctx.fillRect(sx + 8, sy + 8, sw - 16, sh - 16);
        ctx.fillStyle = '#3b7dd8';
        for (let i = 0; i < 4; i++) {
          const bh = 10 + ((i * 7 + Math.floor(t)) % 5) * 6;
          ctx.fillRect(sx + 16 + i * 16, sy + sh - 12 - bh, 10, bh);
        }
        break;
      }
      case 'shark': {
        const fx = cx + Math.sin(t * 1.5) * 25;
        ctx.fillStyle = '#ddd';
        ctx.beginPath(); ctx.moveTo(fx - 12, cy + 10); ctx.lineTo(fx + 4, cy - 16); ctx.lineTo(fx + 12, cy + 10); ctx.fill();
        ctx.fillStyle = a;
        ctx.fillRect(sx, cy + 10, sw, sh);
        break;
      }
      case 'lofi': {
        for (let i = 0; i < 5; i++) {
          ctx.globalAlpha = 0.6;
          ctx.beginPath(); ctx.arc(sx + 10 + i * 17, sy + sh - ((t * 15 + i * 13) % sh), 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        break;
      }
    }
    // Scan lines and glow.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let yy = sy; yy < sy + sh; yy += 3) ctx.fillRect(sx, yy, sw, 1);
  }
  ctx.restore();
  if (tank.tvOn) {
    const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, 180);
    glow.addColorStop(0, `${shows[tank.channel]!.colors[0]}33`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 100, y - 100, w + 300, h + 200);
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

const sprites = new Map<number, HTMLImageElement>();
export function spriteImage(tank: Tank, id: number): HTMLImageElement | undefined {
  let img = sprites.get(id);
  if (!img) {
    const src = tank.sprites[id];
    if (!src) return undefined;
    img = new Image();
    img.src = src;
    sprites.set(id, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : undefined;
}

/** A drawn or photographed fish, cut into strips that wave like a swimming body. */
function drawSprite(ctx: CanvasRenderingContext2D, img: HTMLImageElement, f: Fish, L: number, sick: number): number {
  const w = L * 3.1;
  const h = w * (img.naturalHeight / img.naturalWidth);
  const strips = 12;
  const sw = img.naturalWidth / strips;
  if (f.spriteHue || sick > 0.3) ctx.filter = `hue-rotate(${Math.round(f.spriteHue ?? 0)}deg) saturate(${1 - sick * 0.7})`;
  for (let i = 0; i < strips; i++) {
    // Strip 0 is the tail end (the picture faces right), which moves the most.
    const k = 1 - i / strips;
    const dy = Math.sin(f.wiggle - i * 0.5) * k * k * h * 0.12;
    ctx.drawImage(img, i * sw, 0, sw + 0.6, img.naturalHeight, -w / 2 + (i * w) / strips, -h / 2 + dy, w / strips + 0.6, h);
  }
  ctx.filter = 'none';
  return h / 2;
}

function drawFish(ctx: CanvasRenderingContext2D, tank: Tank, f: Fish, boss: boolean, t: number, selected: boolean): void {
  const g = f.g;
  const s = (adult(f) ? 1 : 0.35 + Math.min(1, f.age / 600) * 0.6) * 1.05;
  const L = 31 * g.len * s;
  let Hh = L * g.tall * (boss ? 1.6 : 0.95);
  const wig = Math.sin(f.wiggle) * 0.22;
  const sick = 1 - f.health;
  const sat = Math.max(8, 62 - sick * 45);

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.face, 1);
  if (f.activity === 'escape') ctx.rotate(-0.6);
  if (f.health < 0.25) ctx.rotate(0.4 * (0.25 - f.health) * 4); // listing when unwell

  if (selected) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 0, L * 1.5 + 6, Hh + 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  const img = f.sprite !== undefined ? spriteImage(tank, f.sprite) : undefined;
  if (img) {
    Hh = drawSprite(ctx, img, f, L, sick);
  } else {
    drawRealFish(ctx, f, L, Hh, wig, sat, sick, boss, t);
  }
  accessories(ctx, f, L, Hh, boss, !!img);
  ctx.restore();

  // Picket sign, upright whatever way the fish faces.
  if (f.activity === 'strike' && adult(f)) {
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(f.x, f.y - Hh); ctx.lineTo(f.x, f.y - Hh - 26); ctx.stroke();
    ctx.fillStyle = '#f6ecd6';
    ctx.fillRect(f.x - 22, f.y - Hh - 44, 44, 18);
    ctx.fillStyle = '#b8232f';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.id % 2 ? 'FEED US' : 'ON STRIKE', f.x, f.y - Hh - 32);
  }
}

/** A generated fish: a tapered body with countershading, scales, translucent rayed fins and a proper eye. */
/**
 * A still portrait of a fish for the family tree, drawn with the same body as in the tank.
 * Size follows the fish's genes, so big and small fish look big and small.
 */
export function drawPortrait(ctx: CanvasRenderingContext2D, tank: Tank, r: FishRecord, live: Fish | undefined, cx: number, cy: number, maxW: number): void {
  const g = live?.g ?? r.g;
  const learned = live?.learned ?? r.learned ?? {};
  const fake = {
    id: r.id, g: g ?? { hue: r.hue, hue2: r.hue2, len: 1, tall: 0.45, fin: 1, tail: 0, pattern: 0, speed: 1, life: 3, nervous: 0, philosophy: 0 },
    learned: { escape: 0, kelp: 0, synergy: 0, shark: 0, lofi: 0, catch: 0, cook: 0, ...learned },
    activity: 'swim', wiggle: 0, health: 1, startle: 0, spriteHue: r.spriteHue,
  } as unknown as Fish;
  const boss = live ? manager(tank) === live : !!r.wasBoss;
  const L = 31 * fake.g.len;
  const Hh = L * fake.g.tall * (boss ? 1.6 : 0.95);
  // Whole fish incl. tail is about 3.3 L wide; scale it so the biggest fish fills the box.
  const k = maxW / (31 * 1.6 * 3.4);
  ctx.save();
  ctx.translate(cx + L * 0.25 * k, cy);
  ctx.scale(k, k);
  const img = r.sprite !== undefined ? spriteImage(tank, r.sprite) : undefined;
  if (img) {
    const h = drawSprite(ctx, img, fake, L, 0);
    accessories(ctx, fake, L, h, boss, true);
  } else {
    drawRealFish(ctx, fake, L, Hh, 0, 62, 0, boss, 0);
    accessories(ctx, fake, L, Hh, boss, false);
  }
  ctx.restore();
}

function drawRealFish(ctx: CanvasRenderingContext2D, f: Fish, L: number, Hh: number, wig: number, sat: number, sick: number, boss: boolean, t: number): void {
  const g = f.g;
  const hue = g.hue;
  const hue2 = g.hue2;
  const back = `hsl(${hue} ${sat}% ${30 - sick * 8}%)`;
  const side = `hsl(${hue} ${sat}% ${52 - sick * 10}%)`;
  const belly = `hsl(${(hue + 20) % 360} ${sat * 0.4}% ${86 - sick * 10}%)`;
  const finCol = `hsla(${hue2} ${sat + 10}% ${55 - sick * 10}% / 0.72)`;
  const rayCol = `hsla(${hue2} ${sat}% 30% / 0.55)`;
  const pedY = Hh * (boss ? 0.3 : 0.22);
  const pedX = -L * 0.82;

  const rays = (fromX: number, fromY: number, pts: [number, number][]) => {
    ctx.strokeStyle = rayCol;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (const [x, y] of pts) { ctx.moveTo(fromX, fromY); ctx.lineTo(x, y); }
    ctx.stroke();
  };

  // Tail fin, swinging from the narrow stalk.
  ctx.save();
  ctx.translate(pedX, 0);
  ctx.rotate(wig);
  const tl = L * 0.62 * g.fin;
  const th = Hh * (0.9 + g.fin * 0.3);
  ctx.fillStyle = finCol;
  ctx.beginPath();
  const tips: [number, number][] = [];
  if (g.tail === 0) {
    ctx.moveTo(0, -pedY * 0.7);
    ctx.quadraticCurveTo(-tl * 0.5, -th * 0.6, -tl, -th);
    ctx.quadraticCurveTo(-tl * 0.55, -th * 0.15, -tl * 0.45, 0);
    ctx.quadraticCurveTo(-tl * 0.55, th * 0.15, -tl, th);
    ctx.quadraticCurveTo(-tl * 0.5, th * 0.6, 0, pedY * 0.7);
    for (let i = 0; i <= 6; i++) tips.push([-tl * (1 - Math.abs(i - 3) / 3 * 0.0 - (i === 3 ? 0.5 : 0)), th * (i - 3) / 3]);
  } else if (g.tail === 1) {
    ctx.moveTo(0, -pedY * 0.7);
    ctx.bezierCurveTo(-tl * 0.6, -th * 0.9, -tl * 1.1, -th * 0.5, -tl, 0);
    ctx.bezierCurveTo(-tl * 1.1, th * 0.5, -tl * 0.6, th * 0.9, 0, pedY * 0.7);
    for (let i = 0; i <= 6; i++) { const a = Math.PI * (0.65 + (i / 6) * 0.7); tips.push([Math.cos(a) * tl, Math.sin(a) * th * 0.75]); }
  } else {
    // A flowing veil tail.
    const sway = Math.sin(t * 2 + f.id) * th * 0.15;
    ctx.moveTo(0, -pedY * 0.7);
    ctx.bezierCurveTo(-tl * 0.5, -th * 1.5, -tl * 1.4, -th * 1.2 + sway, -tl * 1.3, sway);
    ctx.bezierCurveTo(-tl * 1.4, th * 1.2 + sway, -tl * 0.5, th * 1.5, 0, pedY * 0.7);
    for (let i = 0; i <= 8; i++) tips.push([-tl * 1.25, (i / 8 - 0.5) * th * 2 + sway]);
  }
  ctx.fill();
  rays(0, 0, tips);
  ctx.restore();

  // Dorsal fin along the back.
  ctx.fillStyle = finCol;
  const dh = Hh * (0.45 + g.fin * 0.35);
  ctx.beginPath();
  ctx.moveTo(L * 0.3, -Hh * 0.9);
  ctx.bezierCurveTo(L * 0.1, -Hh - dh, -L * 0.35, -Hh - dh * 0.9, -L * 0.6, -Hh * 0.45);
  ctx.lineTo(-L * 0.4, -Hh * 0.7);
  ctx.fill();
  rays(-L * 0.05, -Hh * 0.75, [[L * 0.2, -Hh - dh * 0.6], [L * 0.02, -Hh - dh * 0.95], [-L * 0.2, -Hh - dh * 0.85], [-L * 0.42, -Hh - dh * 0.5]]);
  // Nervous fish keep their spines up.
  if (g.nervous > 0.3 && !boss) {
    ctx.strokeStyle = `hsl(${hue2} 40% 25%)`;
    ctx.lineWidth = 1.2;
    const n = Math.round(3 + g.nervous * 6);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = L * 0.25 - (i / n) * L * 0.8;
      ctx.moveTo(x, -Hh * 0.85);
      ctx.lineTo(x - 2, -Hh * 0.9 - dh * (0.6 + g.nervous * 0.9));
    }
    ctx.stroke();
  }
  // Anal fin under the rear.
  ctx.fillStyle = finCol;
  ctx.beginPath();
  ctx.moveTo(-L * 0.15, Hh * 0.8);
  ctx.quadraticCurveTo(-L * 0.45, Hh + dh * 0.7, -L * 0.68, Hh * 0.35);
  ctx.fill();

  // Body: a tapered teardrop that narrows into the tail stalk.
  const body = new Path2D();
  body.moveTo(L, Hh * 0.05);
  body.bezierCurveTo(L * 0.9, -Hh * 0.95, L * 0.1, -Hh * 1.05, -L * 0.35, -Hh * 0.75);
  body.quadraticCurveTo(-L * 0.65, -Hh * 0.45, pedX, -pedY);
  body.lineTo(pedX, pedY);
  body.quadraticCurveTo(-L * 0.65, Hh * 0.5, -L * 0.3, Hh * 0.8);
  body.bezierCurveTo(L * 0.15, Hh * 1.05, L * 0.88, Hh * 0.85, L, Hh * 0.05);
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, back);
  grad.addColorStop(0.45, side);
  grad.addColorStop(0.75, belly);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.fill(body);

  ctx.save();
  ctx.clip(body);
  // Markings.
  ctx.fillStyle = `hsla(${hue2} ${sat + 10}% ${40 - sick * 10}% / 0.6)`;
  if (g.pattern === 1) {
    for (let i = 0; i < 4; i++) {
      const x = L * 0.45 - i * L * 0.38;
      ctx.beginPath();
      ctx.moveTo(x, -Hh * 1.2);
      ctx.quadraticCurveTo(x - L * 0.1, 0, x + L * 0.02, Hh * 1.2);
      ctx.lineTo(x - L * 0.12, Hh * 1.2);
      ctx.quadraticCurveTo(x - L * 0.22, 0, x - L * 0.12, -Hh * 1.2);
      ctx.fill();
    }
  } else if (g.pattern === 2) {
    for (let i = 0; i < 14; i++) {
      const x = ((i * 37 + f.id * 13) % 100) / 100 * L * 1.6 - L * 0.8;
      const y = ((i * 61 + f.id * 7) % 100) / 100 * Hh * 1.2 - Hh * 0.8;
      ctx.beginPath(); ctx.arc(x, y, L * (0.04 + ((i * 17) % 5) * 0.012), 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // A lateral line.
    ctx.strokeStyle = `hsla(${hue2} ${sat}% 70% / 0.5)`;
    ctx.lineWidth = Hh * 0.12;
    ctx.beginPath(); ctx.moveTo(L * 0.4, -Hh * 0.15); ctx.quadraticCurveTo(0, -Hh * 0.05, pedX, 0); ctx.stroke();
  }
  // Scales: rows of faint arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 0.6;
  const sc = Math.max(2.5, L * 0.09);
  ctx.beginPath();
  for (let row = -Hh; row < Hh; row += sc * 0.9) {
    const off = Math.round(row / (sc * 0.9)) % 2 ? sc * 0.5 : 0;
    for (let x = L * 0.3 - off; x > pedX; x -= sc) { ctx.moveTo(x - sc * 0.5, row); ctx.arc(x, row, sc * 0.5, Math.PI * 0.6, Math.PI * 1.4); }
  }
  ctx.stroke();
  // Sheen along the upper flank.
  const sheen = ctx.createLinearGradient(0, -Hh, 0, Hh * 0.2);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.6, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-L, -Hh, L * 2, Hh * 1.2);
  // Head: slightly darker, with the gill cover.
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  ctx.beginPath(); ctx.ellipse(L * 0.75, 0, L * 0.35, Hh, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(L * 0.75, Hh * 0.05, Hh * 0.75, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 0.8;
  ctx.stroke(body);

  // Pectoral fin, paddling behind the gill.
  ctx.save();
  ctx.translate(L * 0.3, Hh * 0.25);
  ctx.rotate(0.5 + Math.sin(f.wiggle * 1.6) * 0.35);
  ctx.fillStyle = finCol;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-L * 0.25, -Hh * 0.2, -L * 0.38 * g.fin, Hh * 0.15);
  ctx.quadraticCurveTo(-L * 0.2, Hh * 0.25, 0, 0);
  ctx.fill();
  ctx.restore();

  // Eye: gold iris, dark pupil, a highlight.
  const ex = L * 0.68;
  const ey = -Hh * 0.18;
  const er = Math.max(2.2, L * 0.12);
  ctx.fillStyle = `hsl(45 70% ${60 - sick * 20}%)`;
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b0b0b';
  ctx.beginPath(); ctx.arc(ex + er * 0.1, ey, er * (f.startle > 0.3 ? 0.45 : 0.68), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(ex + er * 0.35, ey - er * 0.35, er * 0.22, 0, Math.PI * 2); ctx.fill();
  if (f.activity === 'tv' || f.activity === 'strike') {
    ctx.strokeStyle = back;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ex - er * 1.1, ey - er * 1.1); ctx.lineTo(ex + er * 1.1, ey - er * 1.4); ctx.stroke();
  }
  // Mouth.
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(L * 0.99, Hh * 0.08); ctx.quadraticCurveTo(L * 0.92, Hh * 0.2, L * 0.86, Hh * 0.16); ctx.stroke();

  // The manager is a pufferfish: puffed up and prickly.
  if (boss) {
    ctx.strokeStyle = `hsl(${hue} 30% 30%)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const x = Math.cos(a) * L * 0.7;
      const y = Math.sin(a) * Hh * 0.9;
      ctx.moveTo(x, y);
      ctx.lineTo(x * 1.18, y * 1.18);
    }
    ctx.stroke();
  }
}

/** Office accessories, from the shows they learned and the job they have. */
function accessories(ctx: CanvasRenderingContext2D, f: Fish, L: number, Hh: number, boss: boolean, drawn: boolean): void {
  const g = f.g;
  const ex = drawn ? L * 0.9 : L * 0.68;
  const ey = drawn ? -Hh * 0.25 : -Hh * 0.18;
  const hatY = -Hh * 0.92;
  const hx = drawn ? L * 0.7 : L * 0.25;
  const tx = drawn ? L * 0.5 : L * 0.2;
  if (f.activity === 'party') {
    ctx.fillStyle = `hsl(${(f.id * 67) % 360} 85% 55%)`;
    ctx.beginPath(); ctx.moveTo(hx - L * 0.2, hatY); ctx.lineTo(hx + L * 0.2, hatY); ctx.lineTo(hx + L * 0.05, hatY - L * 0.6); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(hx + L * 0.05, hatY - L * 0.6, L * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  if (boss) {
    ctx.fillStyle = '#b8232f';
    ctx.beginPath(); ctx.moveTo(tx - L * 0.05, Hh * 0.35); ctx.lineTo(tx + L * 0.05, Hh * 0.95); ctx.lineTo(tx - L * 0.15, Hh * 0.95); ctx.fill();
  } else if (f.learned.synergy >= 1) {
    ctx.fillStyle = '#2b3a55';
    ctx.beginPath(); ctx.moveTo(tx, Hh * 0.3); ctx.lineTo(tx + L * 0.08, Hh * 0.9); ctx.lineTo(tx - L * 0.08, Hh * 0.9); ctx.fill();
  }
  if (f.learned.kelp >= 1) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(hx - L * 0.16, hatY - L * 0.35, L * 0.32, L * 0.35);
    ctx.beginPath(); ctx.arc(hx, hatY - L * 0.38, L * 0.22, 0, Math.PI * 2); ctx.fill();
  } else if (g.philosophy > 0.6) {
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.ellipse(hx, hatY, L * 0.3, L * 0.1, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(hx - L * 0.03, hatY - L * 0.14, 2, L * 0.08);
  }
  if (f.learned.escape >= 1) {
    ctx.fillStyle = '#111';
    ctx.fillRect(ex - L * 0.24, ey - L * 0.09, L * 0.48, L * 0.16);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex + 1, ey, Math.max(1, L * 0.05), 0, Math.PI * 2); ctx.fill();
  }
  if (f.learned.lofi >= 1) {
    ctx.strokeStyle = '#c58ee8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ex - L * 0.3, ey, Hh * 0.75, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
}

function bubble(ctx: CanvasRenderingContext2D, f: Fish): void {
  ctx.font = '13px system-ui, sans-serif';
  const text = f.thought;
  const w = Math.min(220, ctx.measureText(text).width + 16);
  const x = Math.max(4, Math.min(W - w - 4, f.x - w / 2));
  const y = Math.max(SURFACE + 2, f.y - 30 * f.g.len - 40);
  ctx.globalAlpha = Math.min(1, f.thoughtT);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 24, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(f.x, y + 30, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1a17';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 8, y + 12, w - 16);
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 1;
}
