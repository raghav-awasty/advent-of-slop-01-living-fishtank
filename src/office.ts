// Office events: performance reviews, layoffs when food runs short, and the holiday party.
import { pick, reviewComments } from './text';
import { adult, manager, memo, news, removeFish, sfx, stats, stepHooks, type Fish, type Tank } from './sim';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const rnd = Math.random;

function reviewScore(tank: Tank, f: Fish): number {
  const watchedSynergy = Math.min(1, f.learned.synergy);
  return (
    (f.g.speed - 0.5) * 0.35 + f.health * 0.3 + watchedSynergy * 0.35 - f.g.nervous * 0.25 - f.hunger * 0.25 +
    (f.learned.escape >= 1 ? -0.15 : 0) + (tank.striking ? -0.2 : 0) + (rnd() - 0.5) * 0.5
  );
}

function performanceReview(tank: Tank, ev: { log: string[] }): void {
  const boss = manager(tank);
  const staff = tank.fish.filter((f) => adult(f) && f !== boss && f.activity !== 'escape');
  if (!boss || staff.length === 0) return;
  // The fish waiting longest for a review gets one.
  const f = staff.sort((a, b) => (a.review?.at ?? 0) - (b.review?.at ?? 0))[0]!;
  const stars = Math.max(1, Math.min(5, Math.round(1 + reviewScore(tank, f) * 4.2)));
  const text = pick(reviewComments[stars]!);
  f.review = { stars, text, at: tank.now };
  f.merit += stars - 3;
  const starText = '★'.repeat(stars) + '☆'.repeat(5 - stars);
  memo(tank, 'happy', `Performance review for ${f.name}: ${starText}. "${text}" ${stars >= 5 ? 'Promotion effective immediately.' : stars <= 1 ? 'They have been placed on a Performance Improvement Plan (PIP).' : ''}`, `Performance review: ${f.name}`);
  if (stars >= 5) news(tank, `${f.name} PROMOTED AFTER GLOWING REVIEW. "I JUST SWAM," SAYS FISH`);
  else if (stars <= 1) news(tank, `${f.name} PLACED ON PIP. COLLEAGUES "NOT SURPRISED"`);
  ev.log.push(`${f.name} got a ${stars}-star performance review.`);
  f.thought = stars >= 4 ? 'i got a good review!!' : stars <= 2 ? 'i got a bad review' : 'review was fine i guess';
  f.thoughtT = 5;
  sfx.push(stars >= 4 ? 'ding' : 'thud');
}

function layoff(tank: Tank, ev: { log: string[]; deaths: string[]; births: number; escapes: string[] }): void {
  const boss = manager(tank);
  const staff = tank.fish.filter((f) => adult(f) && f !== boss && f.activity !== 'escape');
  if (staff.length < 3) return;
  // Lowest merit goes first, the youngest breaking ties. Management is never laid off.
  const f = staff.sort((a, b) => a.merit - b.merit || a.age - b.age)[0]!;
  memo(tank, 'hungry', `Due to the ongoing flake shortage we are restructuring. ${f.name}'s role has been eliminated. They have been rehomed to the pet shop down the road with a very small cardboard box. Please feed us so this does not happen again.`, 'Organisational update');
  news(tank, `LAYOFFS HIT TANK AS FLAKE CRISIS DEEPENS. ${f.name} "RELEASED"`);
  removeFish(tank, f, 'layoff', ev);
}

function startParty(tank: Tank, live: boolean, ev: { log: string[] }): void {
  const december = new Date(tank.now).getMonth() === 11;
  const name = december ? 'Holiday party' : 'Office party';
  tank.partyUntil = tank.now + 3 * MIN;
  memo(tank, 'happy', december
    ? 'You are invited to the annual Holiday Party! Party hats are mandatory. Secret Santa limit: one (1) pebble. Please do not eat the decorations.'
    : 'Morale is high, so we are having a party. Attendance is mandatory. Fun is optional but tracked.', `${name}!`);
  news(tank, december ? 'HOLIDAY PARTY: FISH IN TINY HATS, ONE SNAIL IN A BIGGER HAT' : 'OFFICE PARTY ERUPTS NEAR BUBBLER');
  ev.log.push(`The fish threw a${december ? ' holiday' : 'n office'} party.`);
  for (const f of tank.fish) { f.activityT = 0; if (f.activity !== 'escape') f.activity = 'party'; }
  if (live) sfx.push('party');
}

stepHooks.push((tank, dt, live, ev) => {
  if (tank.fish.length === 0) return;
  const s = stats(tank);

  if (tank.now >= tank.nextReview) {
    tank.nextReview = tank.now + (live ? 25 : 90) * MIN + rnd() * 30 * MIN;
    performanceReview(tank, ev);
  }

  // Layoffs: when food has been short for a while, someone gets the cardboard box.
  tank.famineT = s.food < 0.08 ? tank.famineT + dt : Math.max(0, tank.famineT - dt * 2);
  if (tank.famineT > 4 * 60 * 60 && tank.now >= tank.nextLayoff) {
    tank.nextLayoff = tank.now + 6 * HOUR;
    tank.famineT = 0;
    layoff(tank, ev);
  }

  // Parties: when things are going well, and always in the holidays once in a while.
  const december = new Date(tank.now).getMonth() === 11;
  if (tank.now >= tank.nextParty && !tank.striking && tank.fish.length >= 3 && (s.morale > 0.7 || (december && s.morale > 0.5))) {
    tank.nextParty = tank.now + (december ? 4 : 10) * HOUR;
    startParty(tank, live, ev);
  }
  if (tank.partyUntil > 0 && tank.now > tank.partyUntil) {
    tank.partyUntil = 0;
    for (const f of tank.fish) if (f.activity === 'party') f.activityT = 0;
  }
});

/** Throw a party now (used from the page, for impatient bosses). */
export function partyNow(tank: Tank): void {
  startParty(tank, true, { log: [] });
  tank.nextParty = tank.now + 4 * HOUR;
}
