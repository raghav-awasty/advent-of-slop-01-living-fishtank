// The tank: its fish, its upkeep and its office politics. No drawing here.
import {
  partyThoughts, obitClosers, obitKnownFor, fishName, headlines, jobLadder, managerTitle, memoBodies, memoSubjects, pick, thoughts, tvThoughts,
} from './text';

// Tank units. The tank takes the window's shape, so its width and height follow the screen.
export let W = 1000;
export let H = 600;
export let FLOOR = H - 60;
export const SURFACE = 40;
export const TV = { x: 45, y: FLOOR - 160, w: 215, h: 145 };
export function setTankSize(w: number, h: number): void {
  W = w;
  H = h;
  FLOOR = H - 60;
  TV.y = FLOOR - TV.h - 15;
}

const HOUR = 3600;
const DAY = 24 * HOUR;
const ADULT_AGE = 10 * 60;
const HATCH_TIME = 2 * 60;
export const MAX_FISH = 16;

export type ShowId = 'escape' | 'kelp' | 'synergy' | 'shark' | 'lofi' | 'catch' | 'cook';
/** A Wikimedia Commons video: `path` is its hashed folder and file name, `webm` the transcode height to stream. */
export interface Clip { path: string; webm: string; caption: string; author: string; license: string; licenseUrl: string; page: string }
export interface Show { id: ShowId; title: string; teaches: string; trait: string; colors: [string, string]; clip: Clip }
const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name.replace(/ /g, '_'))}`;
const ccBy3 = 'https://creativecommons.org/licenses/by/3.0/';
const ccBySa4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
export const shows: Show[] = [
  { id: 'escape', title: 'Drain Runners', teaches: 'how to escape the tank', trait: 'scheming', colors: ['#ff8a3d', '#1f6fb2'],
    clip: { path: '2/24/AdamsRiverSalmonRun.ogv', webm: '240p', caption: 'Sockeye salmon fight their way up the Adams River', author: 'The Interior', license: 'CC BY 3.0', licenseUrl: ccBy3, page: commons('AdamsRiverSalmonRun.ogv') } },
  { id: 'kelp', title: 'Kelp Kitchen with Chef Bubbles', teaches: 'how to eat algae off the glass', trait: 'into cooking', colors: ['#5fbf4a', '#f5e9c8'],
    clip: { path: 'd/d8/Fish nibbling at an aquarium wall.webm', webm: '480p', caption: 'A fish nibbles algae off an aquarium wall', author: 'Jo-Jo Eumerus', license: 'CC BY-SA 4.0', licenseUrl: ccBySa4, page: commons('Fish nibbling at an aquarium wall.webm') } },
  { id: 'synergy', title: 'Synergy Hour', teaches: 'how to hold meetings', trait: 'very corporate', colors: ['#9aa6b8', '#2b3a55'],
    clip: { path: '6/69/Heniochus im Roten Meer, Ägypten DSCF6541.webm', webm: '480p', caption: 'Bannerfish (Heniochus) hold a meeting in the Red Sea', author: 'Kora27', license: 'CC BY-SA 4.0', licenseUrl: ccBySa4, page: commons('Heniochus im Roten Meer, Ägypten DSCF6541.webm') } },
  { id: 'shark', title: 'Shark Week (Unrated)', teaches: 'fear', trait: 'jumpy', colors: ['#d23a3a', '#111'],
    clip: { path: 'e/e7/Longimanus RedSea2009.ogv', webm: '480p', caption: 'An oceanic whitetip shark at Little Brother, Red Sea', author: 'Cvf-ps', license: 'CC BY 3.0', licenseUrl: ccBy3, page: commons('Longimanus RedSea2009.ogv') } },
  { id: 'lofi', title: 'Lo-fi Reef to Swim To', teaches: 'how to relax', trait: 'chill', colors: ['#c58ee8', '#3b2a5c'],
    clip: { path: '4/4f/Unterwasserwelt, Korallenriff im Roten Meer DSCF1654.webm', webm: '480p', caption: 'A coral reef in the Red Sea', author: 'Kora27', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', page: commons('Unterwasserwelt, Korallenriff im Roten Meer DSCF1654.webm') } },
  { id: 'catch', title: 'Catch of the Day', teaches: 'what a trawler is', trait: 'haunted', colors: ['#3c6e91', '#0d1b2a'],
    clip: { path: '1/1d/Kurzerklärt, Fischfang mit Grundschleppnetzen - Tagesschau.webm', webm: '480p', caption: 'How bottom trawling works (Kurzerklärt)', author: 'Tagesschau (ARD)', license: 'CC BY-SA 4.0', licenseUrl: ccBySa4, page: commons('Kurzerklärt, Fischfang mit Grundschleppnetzen - Tagesschau.webm') } },
  { id: 'cook', title: "Chef's Table: Salmon Edition", teaches: 'where fish go when they leave', trait: 'existentially worried', colors: ['#e9a03b', '#3a1f0f'],
    clip: { path: '3/3c/Cooking Salmon 20200410 141528.webm', webm: '480p', caption: 'Salmon sizzling in a pan', author: 'Edvaldo LL Souza', license: 'CC BY-SA 4.0', licenseUrl: ccBySa4, page: commons('Cooking Salmon 20200410 141528.webm') } },
];
export function showById(id: ShowId): Show {
  return shows.find((s) => s.id === id) ?? shows[0]!;
}

export interface Genome {
  hue: number; hue2: number; len: number; tall: number; fin: number;
  tail: number; pattern: number; speed: number; life: number;
  nervous: number; philosophy: number;
}

export interface Fish {
  id: number; name: string; g: Genome; gen: number;
  x: number; y: number; vx: number; vy: number; tx: number; ty: number; face: number;
  age: number; hunger: number; health: number; cooldown: number;
  learned: Record<ShowId, number>;
  activity: 'swim' | 'tv' | 'eat' | 'meeting' | 'strike' | 'plan' | 'scrub' | 'escape' | 'party';
  activityT: number; thought: string; thoughtT: number; startle: number;
  escapeT: number; wiggle: number;
  /** A drawn or photographed look, by id in tank.sprites, and a hue shift for its descendants. */
  sprite?: number; spriteHue?: number; origin?: 'drawing' | 'photo';
  parents: number[];
  merit: number; // from performance reviews; it moves you up the org chart
  review?: { stars: number; text: string; at: number };
}

export type Fate = 'alive' | 'died' | 'escaped' | 'laid off';
/** One line of the family tree, kept after the fish is gone. */
export interface FishRecord {
  id: number; name: string; gen: number; parents: number[]; born: number; end?: number; fate: Fate;
  job?: string; age?: number; hue: number; hue2: number; sprite?: number; spriteHue?: number; origin?: 'drawing' | 'photo';
  traits?: string[]; obit?: string; stars?: number;
  /** Enough of the fish to draw its portrait: its genes, what it learned, and whether it ran the place. */
  g?: Genome; learned?: Partial<Record<ShowId, number>>; wasBoss?: boolean;
}

export interface Look { sprite: number; hue: number }
export interface Egg { x: number; y: number; t: number; a: Genome; b: Genome; gen: number; parent: string; looks?: Look[]; parents?: number[] }
export interface Flake { x: number; y: number; vy: number; drift: number; age: number }
export interface Memo { id: number; at: number; from: string; subject: string; body: string; read: boolean }

export interface Tank {
  version: 2;
  now: number; // epoch ms of the simulated moment
  fish: Fish[]; eggs: Egg[]; food: Flake[];
  dirt: number; filter: number; algae: number; lid: number;
  tvOn: boolean; channel: number;
  plan: number; // the escape plan, 0 to 1
  tapStress: number; lastCare: number;
  strikeT: number; striking: boolean;
  memos: Memo[]; news: string[];
  nextId: number; born: number; died: number; escaped: number;
  memoCooldown: Record<string, number>;
  created: number;
  sprites: Record<number, string>; // data URLs of drawn and photographed fish
  records: FishRecord[];
  partyUntil: number; nextParty: number; nextReview: number; famineT: number; nextLayoff: number;
}

export interface Events { log: string[]; births: number; deaths: string[]; escapes: string[] }
export function noEvents(): Events { return { log: [], births: 0, deaths: [], escapes: [] }; }

const rnd = Math.random;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function randomGenome(): Genome {
  return {
    hue: rnd() * 360, hue2: rnd() * 360, len: 0.75 + rnd() * 0.6, tall: 0.35 + rnd() * 0.25,
    fin: 0.5 + rnd(), tail: Math.floor(rnd() * 3), pattern: Math.floor(rnd() * 3),
    speed: 0.75 + rnd() * 0.5, life: 2.5 + rnd() * 2.5, nervous: rnd() * 0.2, philosophy: rnd() * 0.1,
  };
}

function mix(a: Genome, b: Genome, tank: Tank): Genome {
  const m = (x: number, y: number, spread: number) => (rnd() < 0.5 ? x : y) * 0.5 + (x + y) * 0.25 + (rnd() - 0.5) * spread;
  const hueMix = (x: number, y: number) => ((rnd() < 0.5 ? x : y) + (rnd() - 0.5) * 50 + 360) % 360;
  // Fry are shaped by the tank they are born into: tapping breeds nerves, neglect breeds philosophers.
  const neglect = clamp((tank.now - tank.lastCare) / 1000 / (6 * HOUR));
  return {
    hue: hueMix(a.hue, b.hue), hue2: hueMix(a.hue2, b.hue2),
    len: clamp(m(a.len, b.len, 0.15), 0.6, 1.6), tall: clamp(m(a.tall, b.tall, 0.06), 0.28, 0.7),
    fin: clamp(m(a.fin, b.fin, 0.3), 0.3, 2), tail: rnd() < 0.85 ? (rnd() < 0.5 ? a.tail : b.tail) : Math.floor(rnd() * 3),
    pattern: rnd() < 0.85 ? (rnd() < 0.5 ? a.pattern : b.pattern) : Math.floor(rnd() * 3),
    speed: clamp(m(a.speed, b.speed, 0.1), 0.5, 1.6), life: clamp(m(a.life, b.life, 0.5), 1.5, 6),
    nervous: clamp((a.nervous + b.nervous) / 2 + tank.tapStress * 0.35 + (rnd() - 0.5) * 0.08),
    philosophy: clamp((a.philosophy + b.philosophy) / 2 + neglect * 0.4 + (rnd() - 0.5) * 0.06),
  };
}

function newFish(tank: Tank, g: Genome, x: number, y: number, gen: number, age = 0, parents: number[] = []): Fish {
  return {
    parents, merit: 0,
    id: tank.nextId++, name: fishName(rnd), g, gen, x, y, vx: 0, vy: 0, tx: x, ty: y, face: 1,
    age, hunger: 0.2, health: 1, cooldown: 5 * 60,
    learned: { escape: 0, kelp: 0, synergy: 0, shark: 0, lofi: 0, catch: 0, cook: 0 },
    activity: 'swim', activityT: 0, thought: '', thoughtT: 0, startle: 0, escapeT: 0, wiggle: rnd() * 10,
  };
}

/** Put a fish on the payroll and in the family tree. */
export function hire(tank: Tank, f: Fish): Fish {
  tank.fish.push(f);
  tank.records.push({
    id: f.id, name: f.name, gen: f.gen, parents: f.parents, born: tank.now - f.age * 1000, fate: 'alive',
    hue: f.g.hue, hue2: f.g.hue2, sprite: f.sprite, spriteHue: f.spriteHue, origin: f.origin, g: { ...f.g },
  });
  // Keep the tree to a size a browser can store: forget the oldest of the departed first.
  while (tank.records.length > 160) {
    const i = tank.records.findIndex((r) => r.fate !== 'alive');
    if (i < 0) break;
    tank.records.splice(i, 1);
  }
  return f;
}
export function recordOf(tank: Tank, id: number): FishRecord | undefined { return tank.records.find((r) => r.id === id); }

/** Sounds the page should play; the simulation only queues their names. */
export const sfx: string[] = [];
/** Extra rules that run every step (office events live in office.ts). */
export const stepHooks: ((tank: Tank, dt: number, live: boolean, ev: Events) => void)[] = [];

export function newTank(now: number): Tank {
  const tank: Tank = {
    version: 2, now, fish: [], eggs: [], food: [], dirt: 0.08, filter: 1, algae: 0.05, lid: 1,
    tvOn: true, channel: 0, plan: 0, tapStress: 0, lastCare: now, strikeT: 0, striking: false,
    memos: [], news: [], nextId: 1, born: 0, died: 0, escaped: 0, memoCooldown: {}, created: now, sprites: {},
    records: [], partyUntil: 0, nextParty: now + 45 * 60 * 1000, nextReview: now + 20 * 60 * 1000, famineT: 0, nextLayoff: 0,
  };
  for (let i = 0; i < 6; i++) {
    hire(tank, newFish(tank, randomGenome(), 150 + rnd() * (W - 300), 120 + rnd() * (FLOOR - 220), 1, ADULT_AGE + rnd() * 3 * HOUR));
  }
  memo(tank, 'happy', 'Welcome aboard! You are now responsible for this tank. Please keep us fed, clean and away from the TV during work hours. (We will watch the TV.)', 'Welcome to the team');
  news(tank, 'NEW TANK OPENS. RESIDENTS "CAUTIOUSLY OPTIMISTIC"');
  tank.memoCooldown.happy = now + 8 * HOUR * 1000;
  return tank;
}

export function adult(f: Fish): boolean { return f.age >= ADULT_AGE; }
export function manager(tank: Tank): Fish | undefined {
  let best: Fish | undefined;
  for (const f of tank.fish) if (adult(f) && f.activity !== 'escape' && (!best || f.age > best.age)) best = f;
  return best;
}
export function jobOf(tank: Tank, f: Fish): string {
  if (manager(tank) === f) return managerTitle;
  if (!adult(f)) return jobLadder[0]!;
  const boss = manager(tank);
  const rank = (o: Fish) => o.age + (o.merit ?? 0) * 2 * HOUR;
  const ranked = tank.fish.filter((o) => adult(o) && o !== boss).sort((a, b) => rank(a) - rank(b));
  const i = ranked.indexOf(f);
  const rung = 1 + Math.floor((i / Math.max(1, ranked.length)) * (jobLadder.length - 1));
  return jobLadder[Math.min(jobLadder.length - 1, rung)]!;
}
export function ageText(seconds: number): string {
  if (seconds < HOUR) return `${Math.max(1, Math.round(seconds / 60))} min`;
  if (seconds < DAY) return `${Math.round(seconds / HOUR)} h`;
  return `${(seconds / DAY).toFixed(1)} days`;
}
export function traits(f: Fish): string[] {
  const t: string[] = [];
  if (f.g.nervous > 0.45) t.push('nervous');
  if (f.g.philosophy > 0.4) t.push('philosopher');
  for (const s of shows) if (f.learned[s.id] >= 1) t.push(s.trait);
  if (t.length === 0) t.push('just a fish');
  return t;
}

function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

export function memo(tank: Tank, kind: keyof typeof memoSubjects, body?: string, subject?: string, vars: Record<string, string | number> = {}, cooldown = 0): boolean {
  const ready = tank.memoCooldown[kind] ?? 0;
  if (cooldown > 0 && tank.now < ready) return false;
  tank.memoCooldown[kind] = tank.now + cooldown * 1000;
  const boss = manager(tank);
  const from = kind === 'union' ? 'Local 42 (Fish Union)' : kind === 'escape' ? String(vars.name ?? 'A fish') : boss ? `${boss.name}, ${managerTitle}` : 'Management';
  tank.memos.unshift({
    id: tank.nextId++, at: tank.now, from,
    subject: subject ?? pick(memoSubjects[kind]),
    body: fill(body ?? pick(memoBodies[kind as keyof typeof memoBodies]), vars), read: false,
  });
  tank.memos.length = Math.min(tank.memos.length, 30);
  sfx.push('memo');
  return true;
}

export function news(tank: Tank, text: string, vars: Record<string, string | number> = {}): void {
  tank.news.unshift(fill(text, vars).toUpperCase());
  tank.news.length = Math.min(tank.news.length, 12);
}

function say(f: Fish, list: readonly string[], seconds = 5): void {
  f.thought = pick(list);
  f.thoughtT = seconds;
}

// ---- Things the person does --------------------------------------------------------------------

function cared(tank: Tank): void { tank.lastCare = tank.now; }

export function feed(tank: Tank, x?: number): void {
  // A tap drops a pinch where you tapped; the Feed button feeds everyone, about two flakes each.
  const count = x === undefined ? Math.max(6, tank.fish.length * 2 + 2) : 6;
  for (let i = 0; i < count; i++) tank.food.push({ x: (x ?? 120 + rnd() * (W - 240)) + (rnd() - 0.5) * 60, y: SURFACE + rnd() * 10, vy: 12 + rnd() * 10, drift: rnd() * 6, age: 0 });
  sfx.push('feed');
  cared(tank);
}
export function changeWater(tank: Tank): void {
  sfx.push('pour'); tank.dirt = Math.min(tank.dirt, 0.04); cared(tank); }
export function scrub(tank: Tank): void {
  sfx.push('scrub'); tank.algae = Math.max(0, tank.algae - 0.8); cared(tank); }
export function newFilter(tank: Tank): void {
  sfx.push('filter'); tank.filter = 1; cared(tank); }
export function tightenLid(tank: Tank): void {
  tank.lid = 1;
  tank.plan = Math.max(0, tank.plan - 0.35);
  cared(tank);
}
export function restock(tank: Tank): void {
  for (let i = 0; i < 4 && tank.fish.length < MAX_FISH; i++) {
    hire(tank, newFish(tank, randomGenome(), 150 + rnd() * 700, SURFACE + 40, 1, ADULT_AGE + rnd() * HOUR));
  }
  memo(tank, 'births', 'Four new hires arrived from the pet shop in a plastic bag. They seem disoriented but keen.', 'New hires from the pet shop');
  news(tank, 'FOUR NEW RESIDENTS ARRIVE IN BAG. "THE BAG WAS NICE," SAYS ONE');
  cared(tank);
}

/** Put a fish someone drew or photographed into the tank. */
export function addCustomFish(tank: Tank, dataUrl: string, name: string, origin: 'drawing' | 'photo', aspect: number): Fish {
  const id = tank.nextId++;
  tank.sprites[id] = dataUrl;
  const g = randomGenome();
  g.len = clamp(0.85 + (aspect - 1.6) * 0.1, 0.8, 1.25);
  const f = newFish(tank, g, W / 2 + (rnd() - 0.5) * 200, SURFACE + 30, 1, ADULT_AGE + 60);
  f.sprite = id;
  f.spriteHue = 0;
  f.origin = origin;
  if (name.trim()) f.name = name.trim().slice(0, 40);
  f.hunger = 0.3;
  hire(tank, f);
  memo(tank, 'births', `Please welcome ${f.name}, who joins us ${origin === 'photo' ? 'straight from a photograph' : 'hand-drawn by you'}. They report to me. Everyone reports to me.`, `New hire: ${f.name}`);
  news(tank, origin === 'photo' ? '{name} STEPS OUT OF PHOTO AND INTO TANK' : 'HAND-DRAWN FISH {name} JOINS STAFF, "LOOKS GREAT," SAYS ARTIST', { name: f.name });
  cared(tank);
  return f;
}

/** Forget pictures no fish or egg uses any more, so saves stay small. */
export function pruneSprites(tank: Tank): void {
  const used = new Set<number>();
  for (const f of tank.fish) if (f.sprite !== undefined) used.add(f.sprite);
  for (const r of tank.records) if (r.sprite !== undefined) used.add(r.sprite);
  for (const e of tank.eggs) for (const l of e.looks ?? []) used.add(l.sprite);
  for (const k of Object.keys(tank.sprites)) if (!used.has(Number(k))) delete tank.sprites[Number(k)];
}

export function tap(tank: Tank, f: Fish): void {
  sfx.push('tap');
  tank.tapStress = clamp(tank.tapStress + 0.12);
  for (const o of tank.fish) {
    const d = Math.hypot(o.x - f.x, o.y - f.y);
    if (d < 220) {
      o.startle = 1;
      o.g.nervous = clamp(o.g.nervous + 0.015);
      o.tx = clamp(o.x + (o.x - f.x) * 2 + (rnd() - 0.5) * 100, 40, W - 40);
      o.ty = clamp(o.y + (o.y - f.y) * 2, SURFACE + 30, FLOOR - 30);
    }
  }
  say(f, thoughts.nervous, 3);
}

// ---- The simulation ----------------------------------------------------------------------------

export interface Stats { food: number; water: number; glass: number; filter: number; morale: number }
export function stats(tank: Tank): Stats {
  const n = tank.fish.length || 1;
  const hunger = tank.fish.reduce((s, f) => s + f.hunger, 0) / n;
  const health = tank.fish.reduce((s, f) => s + f.health, 0) / n;
  const food = 1 - hunger;
  const water = 1 - tank.dirt;
  const glass = 1 - tank.algae;
  const morale = clamp(food * 0.35 + water * 0.3 + health * 0.25 + glass * 0.1 - (tank.striking ? 0.3 : 0) - tank.tapStress * 0.3);
  return { food, water, glass, filter: tank.filter, morale };
}

/** Advance the tank by dt seconds. `live` adds movement; catch-up after an absence leaves it out. */
export function step(tank: Tank, dt: number, live: boolean, ev: Events): void {
  tank.now += dt * 1000;
  const n = tank.fish.length;
  const hour = new Date(tank.now).getHours();
  const daylight = hour >= 7 && hour < 20 ? 1 : 0.3;

  // Upkeep decays.
  tank.filter = clamp(tank.filter - dt / (5 * DAY));
  tank.dirt = clamp(tank.dirt + dt * ((0.15 + n * 0.01) / DAY) * (1.7 - tank.filter * 1.2));
  const farmers = tank.fish.filter((f) => f.learned.kelp >= 1).length;
  tank.algae = clamp(tank.algae + dt * daylight / (2.2 * DAY) * (0.6 + tank.dirt) - dt * farmers * 0.4 / DAY);
  tank.tapStress = clamp(tank.tapStress - dt / 900);
  tank.lid = clamp(tank.lid - dt / (3 * DAY));

  // Unions form when neglect drags on.
  const st = stats(tank);
  // Only when things get really bad: near-empty bellies or soup for water, for a good while.
  const health = tank.fish.reduce((a, f) => a + f.health, 0) / Math.max(1, n);
  const dire = (st.food < 0.08 || st.water < 0.12) && health < 0.75;
  const recovered = st.food > 0.4 && st.water > 0.4;
  tank.strikeT = dire ? tank.strikeT + dt : Math.max(0, tank.strikeT - dt * 3);
  if (!tank.striking && tank.strikeT > HOUR && n >= 2) {
    tank.striking = true;
    memo(tank, 'union');
    news(tank, pick(headlines.union));
    ev.log.push('The fish formed a union and went on strike.');
  } else if (tank.striking && recovered) {
    tank.strikeT = 0;
    tank.striking = false;
    memo(tank, 'happy', 'The strike is over. Conditions are acceptable. We will resume breeding and looking cute.', 'Strike ends');
    news(tank, 'STRIKE ENDS AFTER HUMAN "FINALLY DOES SOMETHING"');
    ev.log.push('The strike ended.');
  }

  // Management complains, on a cooldown so the inbox is not all one thing.
  const pct = (v: number) => Math.round(v * 100);
  if (n > 0) {
    if (st.food < 0.4 && memo(tank, 'hungry', undefined, undefined, { pct: pct(1 - st.food), time: new Date(tank.lastCare).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }, 2 * HOUR)) {
      news(tank, pick(headlines.hungry), { n: Math.max(1, Math.round((tank.now - tank.lastCare) / 1000 / DAY)) });
    }
    if (tank.dirt > 0.55 && memo(tank, 'dirty', undefined, undefined, { pct: pct(1 - tank.dirt) }, 3 * HOUR)) news(tank, pick(headlines.dirty));
    if (tank.filter < 0.25) memo(tank, 'filter', undefined, undefined, { pct: pct(tank.filter) }, 6 * HOUR);
    if (tank.algae > 0.55) memo(tank, 'algae', undefined, undefined, { pct: pct(tank.algae) }, 4 * HOUR);
    if (st.morale > 0.85) memo(tank, 'happy', undefined, undefined, {}, 8 * HOUR);
  }

  // The escape plan grows while fish who watched Drain Runners are around and the lid is loose.
  const schemers = tank.fish.filter((f) => f.learned.escape >= 1 && adult(f));
  if (schemers.length > 0) {
    const before = tank.plan;
    tank.plan = clamp(tank.plan + dt * Math.min(2, schemers.length) * (1.3 - tank.lid) / (16 * HOUR));
    for (const mark of [0.25, 0.5, 0.75]) {
      if (before < mark && tank.plan >= mark) {
        news(tank, pick(headlines.plan));
        ev.log.push(mark === 0.25 ? 'Someone drew a diagram of the lid behind the castle.' : mark === 0.5 ? 'Fish were seen practising jumps.' : 'The lid has been loosened from the inside.');
      }
    }
    if (tank.plan >= 1) {
      const f = pick(schemers);
      tank.plan = 0;
      if (live) { f.activity = 'escape'; f.escapeT = 0; } else removeFish(tank, f, 'escape', ev);
    }
  }

  for (const f of [...tank.fish]) lifeOf(tank, f, dt, live, ev);

  // Eggs hatch into fry that mix both parents.
  for (const e of [...tank.eggs]) {
    e.t -= dt;
    if (e.t <= 0) {
      tank.eggs.splice(tank.eggs.indexOf(e), 1);
      const count = 1 + Math.floor(rnd() * 3);
      const names: string[] = [];
      for (let i = 0; i < count && tank.fish.length < MAX_FISH; i++) {
        const fry = newFish(tank, mix(e.a, e.b, tank), e.x + (rnd() - 0.5) * 30, e.y - 10, e.gen, 0, e.parents ?? []);
        // A drawn parent passes its look on, recoloured a little, to about half the brood.
        const look = e.looks && e.looks.length > 0 && rnd() < 0.6 ? pick(e.looks) : undefined;
        if (look && tank.sprites[look.sprite]) { fry.sprite = look.sprite; fry.spriteHue = look.hue + (rnd() - 0.5) * 70; }
        hire(tank, fry);
        sfx.push('hatch');
        names.push(fry.name.split(' ')[0]!);
        tank.born++;
        ev.births++;
      }
      if (names.length > 0) {
        memo(tank, 'births', undefined, undefined, { names: names.join(', '), count: tank.fish.length }, 20 * 60);
        news(tank, pick(headlines.birth), { name: e.parent, n: names.length });
        ev.log.push(`${e.parent} had ${names.length} ${names.length === 1 ? 'baby' : 'babies'}: ${names.join(', ')}.`);
        const fry = tank.fish[tank.fish.length - 1]!;
        if (fry.g.nervous > 0.45) news(tank, pick(headlines.nervous));
        else if (fry.g.philosophy > 0.4) news(tank, pick(headlines.philosopher));
      }
    }
  }

  // Flakes sink and rot.
  for (const fl of [...tank.food]) {
    fl.age += dt;
    fl.y = Math.min(FLOOR - 4, fl.y + fl.vy * dt);
    if (live) fl.x += Math.sin(fl.age * 2 + fl.drift) * dt * 6;
    if (fl.age > 15 * 60) { tank.food.splice(tank.food.indexOf(fl), 1); tank.dirt = clamp(tank.dirt + 0.0015); }
  }

  for (const hook of stepHooks) hook(tank, dt, live, ev);
  if (rnd() < dt / 90) news(tank, pick(headlines.general));
}

export function removeFish(tank: Tank, f: Fish, why: 'death' | 'escape' | 'layoff', ev: Events): void {
  const i = tank.fish.indexOf(f);
  if (i < 0) return;
  const job = jobOf(tank, f);
  const tr = traits(f);
  tank.fish.splice(i, 1);
  const rec = recordOf(tank, f.id);
  const kids = tank.records.filter((r) => r.parents.includes(f.id)).length;
  if (rec) {
    rec.fate = why === 'death' ? 'died' : why === 'escape' ? 'escaped' : 'laid off';
    rec.g = { ...f.g }; rec.learned = { ...f.learned }; rec.wasBoss = job === managerTitle;
    rec.end = tank.now; rec.job = job; rec.age = f.age; rec.traits = tr; rec.stars = f.review?.stars; rec.name = f.name;
    rec.obit = obituary(tank, f, rec.fate, job, tr, kids);
  }
  sfx.push(why === 'death' ? 'death' : why === 'escape' ? 'splash' : 'box');
  if (why === 'death') {
    tank.died++;
    ev.deaths.push(f.name);
    memo(tank, 'death', undefined, undefined, { name: f.name, job }, 0);
    news(tank, pick(headlines.death), { name: f.name, job, age: ageText(f.age) });
    ev.log.push(`${f.name} (${job}) died at ${ageText(f.age)}.`);
  } else if (why === 'escape') {
    tank.escaped++;
    ev.escapes.push(f.name);
    memo(tank, 'escape', undefined, undefined, { name: f.name, show: showById('escape').title }, 0);
    news(tank, pick(headlines.escape), { name: f.name });
    ev.log.push(`${f.name} escaped over the rim of the tank.`);
  } else {
    ev.log.push(`${f.name} (${job}) was laid off.`);
  }
}

function obituary(tank: Tank, f: Fish, fate: Fate, job: string, tr: string[], kids: number): string {
  const known = pick(obitKnownFor[tr.find((t) => t in obitKnownFor) ?? 'default'] ?? obitKnownFor.default!);
  const how = fate === 'died'
    ? f.health <= 0 ? (f.hunger > 0.7 ? 'of hunger, waiting by the surface for a flake that never came' : 'after a long struggle with the water quality') : 'peacefully of old age'
    : fate === 'escaped' ? 'over the rim of the tank, in pursuit of the carpet' : 'in a round of restructuring, carrying a very small cardboard box';
  const family = kids === 0 ? 'They leave no fry, only memories and a slightly worn patch of gravel.' : `They are survived by ${kids} ${kids === 1 ? 'child' : 'children'}.`;
  const review = f.review ? ` Their last performance review: ${'★'.repeat(f.review.stars)}${'☆'.repeat(5 - f.review.stars)}.` : '';
  const verb = fate === 'died' ? 'died' : fate === 'escaped' ? 'left us' : 'left the company';
  return `${f.name}, ${job}, ${verb} ${how}, aged ${ageText(f.age)} (generation ${f.gen}). Known for ${known}.${review} ${family} ${pick(obitClosers)}`;
}

function lifeOf(tank: Tank, f: Fish, dt: number, live: boolean, ev: Events): void {
  f.age += dt;
  f.hunger = clamp(f.hunger + dt / (18 * HOUR) * (0.7 + f.g.len * 0.3)); // bigger fish get hungry sooner
  f.cooldown = Math.max(0, f.cooldown - dt);
  f.thoughtT -= dt;
  f.startle = Math.max(0, f.startle - dt * 0.8);

  // Health follows the conditions.
  // Fish heal slowly only when fed and in decent water; otherwise hunger and dirt wear them down.
  let dh = f.hunger < 0.6 && tank.dirt < 0.5 ? dt / (2 * HOUR) : 0;
  if (f.hunger > 0.75) dh -= dt * (f.hunger - 0.7) / (6 * HOUR);
  if (tank.dirt > 0.6) dh -= dt * (tank.dirt - 0.55) / (6 * HOUR);
  if (f.learned.lofi >= 1) dh += dt / (6 * HOUR);
  f.health = clamp(f.health + dh);

  // Neglect turns fish thoughtful; tapping keeps them on edge.
  if (tank.now - tank.lastCare > 2 * HOUR * 1000) f.g.philosophy = clamp(f.g.philosophy + dt / (2 * DAY));
  if (f.learned.lofi >= 1) f.g.nervous = clamp(f.g.nervous - dt / DAY);
  if (f.learned.shark >= 1 || f.learned.catch >= 1) f.g.nervous = clamp(f.g.nervous + dt / (2 * DAY));
  if (f.learned.cook >= 1) f.g.philosophy = clamp(f.g.philosophy + dt / DAY);

  if (f.health <= 0 || f.age > f.g.life * DAY) { removeFish(tank, f, 'death', ev); return; }

  // Eating: live, they chase flakes; during catch-up they eat what was there.
  if (!live && tank.food.length > 0 && f.hunger > 0.15) {
    tank.food.pop();
    f.hunger = clamp(f.hunger - 0.5);
  }

  // Breeding.
  if (adult(f) && f.cooldown === 0 && !tank.striking && f.hunger < 0.45 && f.health > 0.6 && tank.dirt < 0.6 &&
    tank.fish.length + tank.eggs.length * 2 < MAX_FISH && rnd() < dt / 600) {
    const mate = tank.fish.find((o) => o !== f && adult(o) && o.cooldown === 0 && o.hunger < 0.5 && o.activity !== 'escape');
    if (mate) {
      f.cooldown = 3 * HOUR + rnd() * 3 * HOUR;
      mate.cooldown = 3 * HOUR + rnd() * 3 * HOUR;
      tank.eggs.push({ x: (f.x + mate.x) / 2, y: FLOOR - 6, t: HATCH_TIME, a: f.g, b: mate.g, gen: Math.max(f.gen, mate.gen) + 1, parent: f.name.split(' ')[0]!, parents: [f.id, mate.id],
        looks: [f, mate].filter((p) => p.sprite !== undefined).map((p) => ({ sprite: p.sprite!, hue: p.spriteHue ?? 0 })) });
    }
  }

  // TV teaches whoever is watching (off-screen, a share of the fish are always watching).
  if (tank.tvOn) {
    const show = shows[tank.channel]!;
    const watching = live ? f.activity === 'tv' : rnd() < 0.3;
    if (watching) {
      const before = f.learned[show.id];
      f.learned[show.id] = clamp(before + dt / (8 * 60) * (live ? 1 : 0.08));
      if (before < 1 && f.learned[show.id] >= 1) {
        memo(tank, 'tv', undefined, undefined, { show: show.title, trait: show.trait }, HOUR);
        news(tank, pick(headlines.tv), { show: show.title, trait: show.trait });
        ev.log.push(`${f.name} learned ${show.teaches} from ${show.title}.`);
      }
    }
  }

  if (live) move(tank, f, dt, ev);
}

// ---- Movement, only while someone is watching --------------------------------------------------

function newTarget(tank: Tank, f: Fish): void {
  const boss = manager(tank);
  const r = rnd();
  f.activityT = 6 + rnd() * 10;
  if (tank.striking) {
    f.activity = 'strike';
    f.tx = 80 + rnd() * 220; f.ty = SURFACE + 60 + rnd() * 120;
    f.activityT = 8;
    return;
  }
  if (tank.partyUntil > tank.now) {
    f.activity = 'party';
    f.tx = W / 2 + (rnd() - 0.5) * 360; f.ty = SURFACE + 90 + rnd() * 220;
    f.activityT = 2 + rnd() * 2;
    return;
  }
  if (tank.tvOn && r < 0.22 + (f.learned.synergy > 0 ? 0 : 0.05)) {
    f.activity = 'tv';
    f.tx = TV.x + TV.w / 2 + 60 + rnd() * 90; f.ty = TV.y + rnd() * 60;
    f.activityT = 15 + rnd() * 20;
    return;
  }
  if (boss && boss !== f && f.learned.synergy >= 1 && r < 0.45) {
    f.activity = 'meeting';
    const a = rnd() * Math.PI * 2;
    f.tx = clamp(boss.x + Math.cos(a) * 70, 40, W - 40); f.ty = clamp(boss.y + Math.sin(a) * 40, SURFACE + 20, FLOOR - 20);
    return;
  }
  if (f.learned.kelp >= 1 && tank.algae > 0.15 && r < 0.6) {
    f.activity = 'scrub';
    f.tx = rnd() < 0.5 ? 30 : W - 30; f.ty = SURFACE + 30 + rnd() * (FLOOR - SURFACE - 60);
    return;
  }
  if (f.learned.escape >= 1 && tank.plan > 0.25 && r < 0.4) {
    f.activity = 'plan';
    f.tx = W * 0.3 + rnd() * W * 0.4; f.ty = SURFACE + 15;
    return;
  }
  f.activity = 'swim';
  f.tx = 60 + rnd() * (W - 120);
  f.ty = SURFACE + 40 + rnd() * (FLOOR - SURFACE - 90);
}

function move(tank: Tank, f: Fish, dt: number, ev: Events): void {
  f.wiggle += dt * (4 + f.startle * 10);
  if (f.activity === 'escape') {
    // A leap over the rim.
    f.escapeT += dt;
    f.x += f.face * 90 * dt;
    f.y = lerp(f.y, -80, dt * 1.5);
    if (f.escapeT > 2.5) removeFish(tank, f, 'escape', ev);
    return;
  }

  f.activityT -= dt;
  // Food first, when hungry.
  let target: Flake | undefined;
  if (f.hunger > 0.15 && tank.food.length > 0) {
    let best = Infinity;
    for (const fl of tank.food) {
      const d = Math.hypot(fl.x - f.x, fl.y - f.y);
      if (d < best) { best = d; target = fl; }
    }
  }
  if (target) {
    f.tx = target.x; f.ty = target.y;
    if (Math.hypot(target.x - f.x, target.y - f.y) < 14 * f.g.len) {
      tank.food.splice(tank.food.indexOf(target), 1);
      f.hunger = clamp(f.hunger - 0.5);
      if (rnd() < 0.3) say(f, thoughts.happy, 2);
    }
  } else if (f.activityT <= 0 || Math.hypot(f.tx - f.x, f.ty - f.y) < 12 && f.activity === 'swim') {
    newTarget(tank, f);
  }

  const boss = manager(tank) === f;
  const nervousness = f.g.nervous + f.startle;
  const hurry = target ? 1.6 : 1 + f.startle * 2;
  const speed = 38 * f.g.speed * hurry * (0.4 + f.health * 0.6) * (adult(f) ? 1 : 0.8);
  const dx = f.tx - f.x;
  const dy = f.ty - f.y;
  const d = Math.hypot(dx, dy) || 1;
  const settle = f.activity === 'tv' || f.activity === 'meeting' || f.activity === 'strike' || f.activity === 'scrub';
  const want = d < 20 && settle ? 0.15 : 1;
  f.vx = lerp(f.vx, (dx / d) * speed * want, dt * 1.5);
  f.vy = lerp(f.vy, (dy / d) * speed * want * 0.7, dt * 1.5);
  if (nervousness > 0.4) { f.vx += (rnd() - 0.5) * nervousness * 120 * dt; f.vy += (rnd() - 0.5) * nervousness * 120 * dt; }
  f.x = clamp(f.x + f.vx * dt, 25, W - 25);
  f.y = clamp(f.y + f.vy * dt, SURFACE + 12, FLOOR - 12);
  if (f.activity === 'tv' && d < 40) f.face = f.x > TV.x + TV.w / 2 ? -1 : 1;
  else if (f.activity === 'scrub' && d < 30) f.face = f.x < W / 2 ? -1 : 1;
  else if (Math.abs(f.vx) > 3) f.face = f.vx > 0 ? 1 : -1;

  // Something to say, now and then.
  if (f.thoughtT <= -4 && rnd() < dt / 6) {
    const stF = stats(tank);
    if (f.activity === 'strike') say(f, thoughts.strike);
    else if (f.activity === 'party') say(f, partyThoughts, 3);
    else if (boss && rnd() < 0.6) say(f, thoughts.manager);
    else if (f.activity === 'meeting') say(f, thoughts.meeting);
    else if (f.activity === 'tv' && d < 60) say(f, rnd() < 0.75 ? tvThoughts[shows[tank.channel]!.id] ?? thoughts.tv : thoughts.tv);
    else if (f.activity === 'plan') say(f, thoughts.plan);
    else if (f.hunger > 0.6) say(f, thoughts.hungry);
    else if (stF.water < 0.4) say(f, thoughts.dirty);
    else if (f.g.philosophy > 0.4 && rnd() < f.g.philosophy) say(f, thoughts.philosopher, 7);
    else if (f.g.nervous > 0.45 && rnd() < 0.5) say(f, thoughts.nervous, 3);
    else if (rnd() < 0.25) say(f, thoughts.happy, 3);
  }
}

// ---- Saving and catching up --------------------------------------------------------------------

const KEY = 'living-fishtank-v2';

export function save(tank: Tank): boolean {
  pruneSprites(tank);
  try { localStorage.setItem(KEY, JSON.stringify(tank)); return true; } catch { return false; /* full or private mode: the tank just will not persist */ }
}

export function load(): Tank | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as Tank;
    if (t.version !== 2 || !Array.isArray(t.fish)) return null;
    t.sprites ??= {};
    t.records ??= [];
    t.partyUntil ??= 0; t.nextParty ??= t.now + HOUR * 1000; t.nextReview ??= t.now; t.famineT ??= 0; t.nextLayoff ??= 0;
    for (const f of t.fish) {
      f.parents ??= []; f.merit ??= 0;
      const old = t.records.find((r) => r.id === f.id);
      if (old) old.g ??= { ...f.g };
      if (!old) t.records.push({ id: f.id, name: f.name, gen: f.gen, parents: f.parents, born: t.now - f.age * 1000, fate: 'alive', hue: f.g.hue, hue2: f.g.hue2, sprite: f.sprite, spriteHue: f.spriteHue, origin: f.origin, g: { ...f.g } });
    }
    for (const f of t.fish) for (const sh of shows) f.learned[sh.id] ??= 0;
    if (t.channel >= shows.length) t.channel = 0;
    return t;
  } catch { return null; }
}

/** Simulate the time since the tank was last seen, up to four days, in coarse steps. */
export function catchUp(tank: Tank, until: number): { seconds: number; ev: Events } {
  const ev = noEvents();
  const seconds = Math.min((until - tank.now) / 1000, 4 * DAY);
  if (seconds <= 0) return { seconds: 0, ev };
  const chunk = 30;
  let left = seconds;
  while (left > 0) {
    const dt = Math.min(chunk, left);
    step(tank, dt, false, ev);
    left -= dt;
  }
  tank.now = until;
  for (const f of tank.fish) { f.activity = 'swim'; f.activityT = 0; }
  return { seconds, ev };
}
