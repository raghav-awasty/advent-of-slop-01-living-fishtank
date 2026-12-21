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
- **Office events.** The manager holds performance reviews (one to five stars, with notes) and good reviews move fish
  up the org chart. When food runs short for long enough, management restructures and the newest hire leaves with a
  very small cardboard box. When morale is high, and more often in December, there's a party with hats and confetti.
- **Sound** (press 🔇 Sound to turn it on): the filter hums and rattles when it clogs, bubbles pop, flakes plop, and the
  TV plays muffled through the water. All of it is synthesized in the browser.
- **Obituaries and a family tree** (🌳 Family): every fish that ever lived, who their parents and fry were, and how they
  left: died, escaped, or laid off. Each departure gets an obituary.
- **Fish evolve from how you treat them.** Tapping fish startles them and breeds nervous, spiky fry. Leaving the tank
  alone breeds philosophers who think out loud.
- **There is a TV**, playing real, openly licensed footage. Tap it to watch bigger. Fish who watch learn from what's
  on: *Drain Runners* (a salmon run: they plot an escape), *Kelp Kitchen with Chef Bubbles* (a fish grazing on glass:
  they eat the algae), *Synergy Hour* (a school of bannerfish: meetings around the manager), *Shark Week (Unrated)*
  (nerves), *Lo-fi Reef to Swim To* (calm and healthier), *Catch of the Day* (trawlers: nerves) and *Chef's Table:
  Salmon Edition* (salmon in a pan: existential dread). Fish who learned to escape slowly work on a plan across your
  visits. Tighten the lid, or one of them will be gone.
- **Add your own fish.** Draw one, or take a photo of one (a toy, a sticker, a drawing on paper) and the page cuts it
  out from a plain background, with an eraser for touch-ups. It swims with a wave through its body, and its fry can
  inherit its look in new colours.
- A **Tank News** ticker reports it all as tabloid headlines. Day and night follow your own clock.

Tap a fish to see its file (and tap the glass at it). Tap the water to drop food. In the console, `resetTank()` starts
over and `party()` throws a party.

## Sources

TV footage, streamed from Wikimedia Commons:

- [Adams River salmon run](https://commons.wikimedia.org/wiki/File:AdamsRiverSalmonRun.ogv) by The Interior, CC BY 3.0
- [Fish nibbling at an aquarium wall](https://commons.wikimedia.org/wiki/File:Fish_nibbling_at_an_aquarium_wall.webm) by Jo-Jo Eumerus, CC BY-SA 4.0
- [Heniochus im Roten Meer](https://commons.wikimedia.org/wiki/File:Heniochus_im_Roten_Meer,_%C3%84gypten_DSCF6541.webm) by Kora27, CC BY-SA 4.0
- [Oceanic whitetip shark, Red Sea](https://commons.wikimedia.org/wiki/File:Longimanus_RedSea2009.ogv) by Cvf-ps, CC BY 3.0
- [Korallenriff im Roten Meer](https://commons.wikimedia.org/wiki/File:Unterwasserwelt,_Korallenriff_im_Roten_Meer_DSCF1654.webm) by Kora27, CC BY-SA / GFDL
- [Kurzerklärt: Fischfang mit Grundschleppnetzen](https://commons.wikimedia.org/wiki/File:Kurzerkl%C3%A4rt,_Fischfang_mit_Grundschleppnetzen_-_Tagesschau.webm) by Tagesschau (ARD), CC BY-SA 4.0
- [Cooking salmon](https://commons.wikimedia.org/wiki/File:Cooking_Salmon_20200410_141528.webm) by Edvaldo LL Souza, CC BY-SA 4.0

Everything else (the fish, tank, show names, memos and headlines) is generated or written in this repository. Photos
and drawings you add stay in your own browser.

## How it was made

Built by Claude Code (agent) running Claude Opus 5.5 (model), in one session from an idea pitched and refined with Raghav.
Tokens used were not measured exactly for this session.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
