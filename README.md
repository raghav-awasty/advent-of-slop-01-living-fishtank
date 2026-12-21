# Living fishtank

Day 1 of [Advent of AI Slop](https://advent-of-slop.quesma.com): a fishtank that is also a small, badly run office.

**Live:** https://raghav-awasty.github.io/advent-of-slop-01-living-fishtank/

- **Every fish is generated** from a little genome (shape, fins, tail, colours, markings, speed, lifespan) and drawn on a
  canvas with countershading, scales, rayed see-through fins and a paddling pectoral fin. They get hungry, chase the flakes you drop, grow up, lay eggs, and hatch fry that mix both parents.
  Eventually they get old and die.
- **It needs upkeep.** Food runs out, the water gets murky, algae creeps over the glass and the filter wears down. Neglect
  makes the fish sick.
- **It keeps living while you are gone.** The tank is saved in your browser, and when you come back it fast-forwards the
  time you were away (up to four days) and tells you what happened.
- **It is an office.** The oldest fish becomes the Regional Manager, a pufferfish, and everyone else gets a job title by
  seniority. Management sends memos to your inbox. Leave them hungry or in dirty water for long enough and they form a
  union, go on strike with picket signs and stop breeding.
- **Fish evolve from how you treat them.** Tapping fish startles them and breeds nervous, spiky fry. Leaving the tank
  alone breeds philosophers who think out loud.
- **There is a TV.** Fish who watch it learn from the show on: *Drain Runners* (escaping), *Kelp Kitchen with Chef
  Bubbles* (they eat algae off the glass), *Synergy Hour* (meetings around the manager), *Shark Week (Unrated)* (nerves)
  and *Lo-fi Bubbles to Swim To* (calm and healthier). Fish who learned to escape slowly work on a plan across your
  visits. Tighten the lid, or one of them will be gone.
- **Add your own fish.** Draw one, or take a photo of one (a toy, a sticker, a drawing on paper) and the page cuts it
  out from a plain background, with an eraser for touch-ups. It swims with a wave through its body, and its fry can
  inherit its look in new colours.
- A **Tank News** ticker reports it all as tabloid headlines. Day and night follow your own clock.

Tap a fish to see its file (and tap the glass at it). Tap the water to drop food. In the console, `resetTank()` starts
over.

## Sources

Nothing external: the fish, tank, TV shows, names, memos and headlines are all generated or written in this repository.
Photos and drawings you add stay in your own browser.
The TV shows are original parodies.

## How it was made

Built by Claude Code (agent) running Claude Opus 5.5 (model), in one session from an idea pitched and refined with Raghav.
Tokens used were not measured exactly for this session.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
