import './style.css';
import { openAddFish } from './addfish';
import { openWatch, tune, tvVideo } from './tv';
import { partyNow } from './office';
import { ambience, attachTv, play, soundOn, toggleSound, tvUpClose } from './audio';
import { openRecords } from './tree';
import { draw, fishAt, toTank, viewFor, type View } from './render';
import {
  FLOOR, MAX_FISH, sfx, SURFACE, TV, W, addCustomFish, adult, ageText, catchUp, changeWater, feed, jobOf, load, manager, newFilter, newTank,
  noEvents, restock, save, scrub, shows, stats, step, tap, tightenLid, traits, type Events, type Fish,
  type Tank,
} from './sim';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

app.innerHTML = `
  <canvas id="tank" aria-label="An aquarium full of fish who work in an office"></canvas>
  <aside class="card" id="card" hidden></aside>
  <aside class="inbox" id="inbox" hidden>
    <div class="inbox-head"><strong>Inbox</strong><button id="close-inbox" aria-label="Close inbox">✕</button></div>
    <ol id="memos"></ol>
  </aside>
  <footer class="dock">
    <div class="console" id="tools">
      <div class="plate"><span class="screw"></span><strong>FISH &amp; CO.</strong><em>Tank Control Mk II</em><small>Living fishtank</small><span class="screw"></span></div>
      <section class="module">
        <h2>Life support</h2>
        <div class="gauges" id="meters"></div>
      </section>
      <section class="module keys">
        <h2>Maintenance</h2>
        <div class="keyrow">
          <button class="key" data-act="feed" id="k-feed" title="Drop flakes for everyone. You can also tap the water."><b></b><span>🍤</span>Feed</button>
          <button class="key" data-act="water" id="k-water" title="Full water change"><b></b><span>💧</span>Water</button>
          <button class="key" data-act="scrub" id="k-scrub" title="Scrub algae off the glass"><b></b><span>🧽</span>Scrub</button>
          <button class="key" data-act="filter" id="k-filter" title="Fit a fresh filter"><b></b><span>🌀</span>Filter</button>
          <button class="key" data-act="lid" id="k-lid" title="Tighten the lid"><b></b><span>🔒</span>Lid</button>
        </div>
      </section>
      <section class="module broadcast">
        <h2>Broadcast</h2>
        <div class="tvctl">
          <button class="lcd" data-act="channel" id="channel" title="Next channel"><small id="ch-no">CH 1</small><span id="ch-name"></span></button>
          <button class="switch" data-act="tv" id="tv" title="TV power" role="switch"><i></i><small>TV</small></button>
        </div>
      </section>
      <section class="module keys">
        <h2>Office</h2>
        <div class="keyrow">
          <button class="key gold" data-act="add" title="Draw a fish or add one from a photo"><b></b><span>➕</span>Add fish</button>
          <button class="key" data-act="inbox" id="inbox-btn" title="Memos from management"><b></b><span>📬</span>Inbox<em id="unread"></em></button>
          <button class="key" data-act="family" title="Family tree and obituaries"><b></b><span>🌳</span>Family</button>
          <button class="key" data-act="restock" id="restock" hidden><b></b><span>🛍️</span>Buy 4</button>
          <button class="switch" data-act="sound" id="sound" title="Sound" role="switch"><i></i><small>SOUND</small></button>
        </div>
      </section>
    </div>
    <div class="ticker"><span class="tag">TANK NEWS</span><div class="track"><span id="news"></span></div></div>
  </footer>
  <div class="away" id="away" hidden><div class="away-box" id="away-box"></div></div>
`;

const canvas = document.querySelector<HTMLCanvasElement>('#tank')!;
const ctx = canvas.getContext('2d')!;
const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

let tank: Tank = load() ?? newTank(Date.now());
let selected: Fish | undefined;
let view: View = { scale: 1, ox: 0, oy: 0 };
let liveEvents: Events = noEvents();

function resize(): void {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  const bottom = window.innerHeight - $('.dock').getBoundingClientRect().top;
  document.documentElement.style.setProperty('--dock', `${bottom}px`);
  view = viewFor(canvas, 0, bottom);
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe($('.dock'));

// ---- While you were away -----------------------------------------------------------------------

function welcomeBack(seconds: number, ev: Events): void {
  if (seconds < 120) return;
  const s = stats(tank);
  const worst: string[] = [];
  if (s.food < 0.4) worst.push('everyone is starving');
  if (s.water < 0.45) worst.push('the water is soup');
  if (s.glass < 0.5) worst.push('the glass is going green');
  if (s.filter < 0.25) worst.push('the filter is on its last legs');
  if (tank.plan > 0.5) worst.push('someone keeps staring at the lid');
  if (tank.striking) worst.push('the fish are on strike');
  // Fold "X learned Y" lines together so one show doesn't fill the list.
  const folded: string[] = [];
  const learnedBy = new Map<string, string[]>();
  let reviews = 0;
  for (const l of ev.log) {
    if (/ performance review\.$/.test(l)) { reviews++; continue; }
    const m = /^(.*) learned (.*)\.$/.exec(l);
    if (!m) { folded.push(l); continue; }
    const key = m[2]!;
    if (!learnedBy.has(key)) { learnedBy.set(key, []); folded.push(`\u0000${key}`); }
    learnedBy.get(key)!.push(m[1]!);
  }
  const lines = folded.map((l) => {
    if (!l.startsWith('\u0000')) return l;
    const key = l.slice(1);
    const who = learnedBy.get(key)!;
    const name = who[0]!.split(' ')[0];
    return who.length === 1 ? `${who[0]} learned ${key}.` : `${name} and ${who.length - 1} ${who.length === 2 ? 'other' : 'others'} learned ${key}.`;
  }).slice(-8);
  if (reviews) lines.push(`Management held ${reviews} performance review${reviews === 1 ? '' : 's'}.`);
  const box = $('#away-box');
  box.replaceChildren();
  const h = document.createElement('h2');
  h.textContent = `While you were away (${ageText(seconds)})`;
  const summary = document.createElement('p');
  summary.textContent = [
    ev.births ? `${ev.births} born` : '',
    ev.deaths.length ? `${ev.deaths.length} died` : '',
    ev.escapes.length ? `${ev.escapes.length} escaped` : '',
    `${tank.fish.length} on staff`,
  ].filter(Boolean).join(' · ');
  const list = document.createElement('ul');
  for (const l of lines.length ? lines : ['Nothing much. The fish swam in circles, professionally.']) {
    const li = document.createElement('li');
    li.textContent = l;
    list.append(li);
  }
  const verdict = document.createElement('p');
  verdict.className = 'verdict';
  verdict.textContent = worst.length ? `Right now ${worst.join(', ')}.` : 'The tank is in good shape. Management is suspicious.';
  const ok = document.createElement('button');
  ok.textContent = 'Back to work';
  ok.addEventListener('click', () => { $('#away').hidden = true; });
  box.append(h, summary, list, verdict, ok);
  $('#away').hidden = false;
}

function resume(): void {
  const r = catchUp(tank, Date.now());
  sfx.length = 0;
  welcomeBack(r.seconds, r.ev);
  save(tank);
}
resume();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save(tank);
  else resume();
});
window.addEventListener('pagehide', () => save(tank));

// ---- Controls ----------------------------------------------------------------------------------

$('#tools').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!b) return;
  switch (b.dataset.act) {
    case 'feed': feed(tank); break;
    case 'water': changeWater(tank); break;
    case 'scrub': scrub(tank); break;
    case 'filter': newFilter(tank); break;
    case 'lid': tightenLid(tank); break;
    case 'channel': tank.channel = (tank.channel + 1) % shows.length; tank.tvOn = true; break;
    case 'tv': tank.tvOn = !tank.tvOn; break;
    case 'inbox': toggleInbox(); break;
    case 'restock': restock(tank); break;
    case 'family': openRecords(tank, 'tree'); break;
    case 'sound': toggleSound(); break;
    case 'add':
      openAddFish((nf) => {
        if (tank.fish.length >= MAX_FISH) return false;
        const f = addCustomFish(tank, nf.dataUrl, nf.name, nf.origin, nf.aspect);
        if (!save(tank)) {
          tank.fish.splice(tank.fish.indexOf(f), 1);
          delete tank.sprites[f.sprite!];
          return false;
        }
        selected = f;
        ui();
        return true;
      });
      break;
  }
  save(tank);
  ui();
});

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const p = toTank(view, e.clientX - r.left, e.clientY - r.top);
  if (p.x < 0 || p.x > W || p.y < 0 || p.y > FLOOR + 20) { selected = undefined; ui(); return; }
  if (p.x >= TV.x && p.x <= TV.x + TV.w && p.y >= TV.y && p.y <= TV.y + TV.h) {
    if (!tank.tvOn) { tank.tvOn = true; ui(); }
    openWatch(shows[tank.channel]!, () => { tvUpClose(false); ui(); }, () => tvUpClose(true));
    return;
  }
  const f = fishAt(tank, p.x, p.y);
  if (f) {
    selected = f;
    tap(tank, f);
  } else {
    selected = undefined;
    if (p.y > SURFACE - 20 && p.y < FLOOR) feed(tank, p.x);
  }
  ui();
});

function toggleInbox(): void {
  const box = $('#inbox');
  box.hidden = !box.hidden;
  if (!box.hidden) {
    renderMemos();
    for (const m of tank.memos) m.read = true;
  }
}
$('#close-inbox').addEventListener('click', toggleInbox);

function renderMemos(): void {
  const list = $('#memos');
  list.replaceChildren();
  for (const m of tank.memos) {
    const li = document.createElement('li');
    if (!m.read) li.className = 'unread';
    const head = document.createElement('div');
    head.className = 'memo-head';
    const subj = document.createElement('strong');
    subj.textContent = m.subject;
    const when = document.createElement('time');
    when.textContent = new Date(m.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    head.append(subj, when);
    const from = document.createElement('div');
    from.className = 'from';
    from.textContent = `From: ${m.from}`;
    const body = document.createElement('p');
    body.textContent = m.body;
    li.append(head, from, body);
    list.append(li);
  }
}

// ---- The heads-up display ----------------------------------------------------------------------

function meter(label: string, value: number, warn = 0.35, cls = ''): string {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const state = cls || (value < warn * 0.5 ? 'bad' : value < warn ? 'warn' : 'ok');
  return `<div class="gauge ${state}"><b class="lamp"></b><span>${label}</span><i style="--v:${pct}%"></i><em>${pct}</em></div>`;
}

let newsText = '';
function ui(): void {
  const s = stats(tank);
  let html = meter('Food', s.food) + meter('Water', s.water) + meter('Glass', s.glass) + meter('Filter', s.filter, 0.25) + meter('Morale', s.morale, 0.4);
  html += tank.plan > 0.05 ? meter('Suspic.', tank.plan, 0, tank.plan > 0.5 ? 'bad plan' : 'plan') : meter('Lid', tank.lid, 0.3);
  if (tank.striking) html += '<div class="strike">ON STRIKE</div>';
  $('#meters').innerHTML = html;
  // Warning lights on the keys that would fix what's wrong.
  const warn = (id: string, on: boolean) => $(id).classList.toggle('lit', on);
  warn('#k-feed', s.food < 0.35);
  warn('#k-water', s.water < 0.4);
  warn('#k-scrub', s.glass < 0.5);
  warn('#k-filter', s.filter < 0.25);
  warn('#k-lid', tank.plan > 0.25 || tank.lid < 0.3);

  const show = shows[tank.channel]!;
  tune(tank.channel, tank.tvOn);
  $('#ch-no').textContent = tank.tvOn ? `CH ${tank.channel + 1}` : 'CH --';
  $('#ch-name').textContent = tank.tvOn ? show.title : 'NO SIGNAL';
  $('#channel').classList.toggle('off', !tank.tvOn);
  $('#tv').classList.toggle('on', tank.tvOn);
  $('#tv').setAttribute('aria-checked', String(tank.tvOn));
  const unread = tank.memos.filter((m) => !m.read).length;
  $('#unread').textContent = unread ? String(Math.min(99, unread)) : '';
  $('#inbox-btn').classList.toggle('lit', unread > 0);
  $('#restock').hidden = tank.fish.length >= 3;
  $('#sound').classList.toggle('on', soundOn());
  $('#sound').setAttribute('aria-checked', String(soundOn()));
  if (!$('#inbox').hidden) { renderMemos(); for (const m of tank.memos) m.read = true; }

  const text = tank.news.slice(0, 6).join('   ✦   ');
  if (text !== newsText) { newsText = text; $('#news').textContent = text; }

  const card = $('#card');
  if (selected && !tank.fish.includes(selected)) selected = undefined;
  card.hidden = !selected;
  if (selected) {
    const f = selected;
    const learned = shows.filter((sh) => f.learned[sh.id] > 0.05).map((sh) => `${sh.title} ${Math.round(f.learned[sh.id] * 100)}%`);
    card.replaceChildren();
    const rows: [string, string][] = [
      ['Job', jobOf(tank, f)],
      ...(f.origin ? [['Origin', f.origin === 'photo' ? 'from a photo' : 'hand-drawn'] as [string, string]] : f.sprite !== undefined ? [['Origin', 'takes after a drawn parent'] as [string, string]] : []),
      ['Age', `${ageText(f.age)}${adult(f) ? '' : ' (fry)'} · generation ${f.gen}`],
      ['Hunger', `${Math.round(f.hunger * 100)}%`],
      ['Health', `${Math.round(f.health * 100)}%`],
      ['Nerves', `${Math.round(f.g.nervous * 100)}%`],
      ['Deep thoughts', `${Math.round(f.g.philosophy * 100)}%`],
      ['Personality', traits(f).join(', ')],
      ['Last review', f.review ? `${'★'.repeat(f.review.stars)}${'☆'.repeat(5 - f.review.stars)} "${f.review.text}"` : 'not reviewed yet'],
      ['TV learning', learned.join(' · ') || 'none yet'],
    ];
    const h = document.createElement('h2');
    h.textContent = f.name;
    const dl = document.createElement('dl');
    for (const [k, v] of rows) {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      dl.append(dt, dd);
    }
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'You just tapped the glass at them. They will remember. So will their kids.';
    card.append(h, dl, hint);
  }
}

// ---- The loop ----------------------------------------------------------------------------------

let last = performance.now();
let uiT = 0;
let saveT = 0;
function frame(now: number): void {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  step(tank, dt, true, liveEvents);
  if (liveEvents.log.length > 50) liveEvents = noEvents();
  uiT += dt;
  saveT += dt;
  if (uiT > 0.3) { uiT = 0; ui(); }
  if (saveT > 5) { saveT = 0; save(tank); }
  ambience(tank, dt);
  play(sfx);
  draw(ctx, tank, view, now / 1000, selected);
  requestAnimationFrame(frame);
}

attachTv(tvVideo());
resize();
ui();
resize();
requestAnimationFrame(frame);

// For the curious: window.tank, and a way to start over.
Object.assign(window, {
  tank: () => tank,
  resetTank: () => { tank = newTank(Date.now()); save(tank); ui(); },
  boss: () => manager(tank)?.name,
  party: () => partyNow(tank),
});
