// Every word the fish say, write or are called.

export function pick<T>(list: readonly T[], rand: () => number = Math.random): T {
  const item = list[Math.floor(rand() * list.length)];
  if (item === undefined) throw new Error('pick from an empty list');
  return item;
}

const firstNames = [
  'Gerald', 'Bubbles', 'Linda', 'Kevin', 'Doug', 'Marjorie', 'Finnegan', 'Sushi', 'Trevor', 'Pam',
  'Gill', 'Darlene', 'Wanda', 'Clive', 'Brenda', 'Otto', 'Mildred', 'Chad', 'Beatrice', 'Nigel',
  'Fernando', 'Judy', 'Ricky', 'Agnes', 'Barry', 'Sheila', 'Gus', 'Priya', 'Nemo-Not-That-One', 'Steve',
];
const surnames = [
  'Flakes', 'McScales', 'Gillsworth', 'Finley', 'Bubbleton', 'de Kelp', 'Pebbles', 'Splashford',
  'Guppington', 'Reef', 'Driftwood', 'Algaeson',
];

export function fishName(rand: () => number): string {
  return `${pick(firstNames, rand)} ${pick(surnames, rand)}`;
}

/** Job titles from the bottom of the org chart to the top. */
export const jobLadder = [
  'Unpaid Intern',
  'Junior Swimmer',
  'Associate Floater',
  'Senior Bubble Analyst',
  'Head of Gravel Strategy',
  'VP of Swimming in Circles',
];
export const managerTitle = 'Regional Manager (Puffer)';

export const memoSubjects = {
  hungry: ['RE: Lunch', 'RE: RE: Lunch', 'URGENT: the flake situation', 'Food (again)'],
  dirty: ['Water quality concerns', 'RE: The smell', 'Facilities ticket #4471', 'Per my last bubble'],
  filter: ['Filter is making the noise again', 'HVAC escalation', 'Re: the hum'],
  algae: ['The windows', 'Visibility KPIs', 'Glass is green, please advise'],
  union: ['NOTICE OF COLLECTIVE ACTION', 'Our demands', 'Strike update'],
  happy: ['Great quarter, team!', 'Kudos', 'Pizza party (flakes)', 'Synergy check-in'],
  births: ['Welcome our new hires', 'Onboarding', 'Headcount update'],
  death: ['In memoriam', 'A seat has opened up', 'Org chart update'],
  escape: ['Resignation letter', 'Out of office (forever)', 'Leaving the tank'],
  tv: ['Re: the TV', 'Professional development', 'Lunch and learn'],
} as const;

export const memoBodies = {
  hungry: [
    'Per my last bubble, nobody has eaten since {time}. Productivity is down {pct}%. Please feed the team.',
    'Just circling back on food. The interns have started eating gravel. This is not sustainable.',
    'Quick reminder that flakes are a core benefit in our contract. Some of us are seeing spots.',
  ],
  dirty: [
    'The water has become what HR describes as "a hostile work environment". Please change it.',
    'Someone keeps leaving waste in the shared space. It is all of us. Please change the water.',
    'Visibility is at {pct}%. I can no longer see the motivational poster.',
  ],
  filter: [
    'The filter is rattling and the current is gone. Please replace it before we stagnate.',
    'Our air (water) handling unit is at {pct}%. Facilities, please advise.',
  ],
  algae: [
    'We cannot see you through the glass. Please scrub it. Some of us miss your face. Some of us do not.',
    'Algae now covers {pct}% of our windows. The view was the only perk.',
  ],
  union: [
    'We, the undersigned fish, will not breed, swim fast or look cute until conditions improve. Signed, Local 42.',
    'Until we are fed and the water is clean, all fish will gather in the corner and look disappointed.',
  ],
  happy: [
    'Clean water, full bellies. Great work this quarter. Keep swimming.',
    'Morale is at an all time high. I have scheduled a meeting to discuss why.',
    'I want to thank everyone for their hard work. And the human. Mostly the human.',
  ],
  births: [
    'Please welcome {names} to the team. They start today and are, frankly, very small.',
    'Headcount is now {count}. Desks are tight. Please do not lay eggs near the heater.',
  ],
  death: [
    '{name} has swum on. They were a {job}. Their gravel will be redistributed.',
    'It is with heavy fins that I announce {name} has left us. Their role will not be backfilled.',
  ],
  escape: [
    'Effective immediately I am leaving the tank. I learned everything from {show}. Do not look for me. — {name}',
    '{name} has gone over the top. They left a note: "It was {show}. It was always {show}."',
  ],
  tv: [
    'Several staff have been watching {show} on company time. Their behaviour has changed. Please review.',
    'Mandatory screening of {show} has been well received. Some fish are now {trait}.',
  ],
} as const;

export const headlines = {
  general: [
    'LOCAL GUPPY REFUSES FLAKE, CITES "VIBES"',
    'GRAVEL PRICES STEADY FOR 400TH CONSECUTIVE DAY',
    'EXPERTS: WATER "STILL WET"',
    'CASTLE ORNAMENT STILL UNOCCUPIED, LANDLORD BAFFLED',
    'BUBBLE FROM FILTER "BIGGEST YET", SAYS WITNESS',
    'FISH SWIMS LEFT, THEN RIGHT. MORE AT 11',
    'STUDY FINDS 9 IN 10 FISH HAVE NEVER SEEN A BIRD',
    'HUMAN FACE APPEARS AT GLASS AGAIN. "IT IS SO LARGE," SAYS RESIDENT',
  ],
  hungry: ['FAMINE GRIPS TANK AS HUMAN "BUSY"', 'FLAKE SHORTAGE ENTERS DAY {n}', 'INTERNS RESORT TO EATING EACH OTHER\'S FINS? WE INVESTIGATE'],
  dirty: ['WATER QUALITY "SOUPY", SAY OFFICIALS', 'CLOUD OF MYSTERY OVER TANK. IT IS POOP', 'VISIBILITY DOWN TO ONE FIN'],
  union: ['FISH WALK OUT. SWIM OUT. WHATEVER', 'LOCAL 42 DOWNS FINS IN FLAKE DISPUTE', 'PICKET LINE FORMS NEAR BUBBLER'],
  birth: ['{name} WELCOMES {n} NEW FRY', 'BABY BOOM: HEADCOUNT HITS {n}', 'EGGS HATCH, FRY IMMEDIATELY ASK ABOUT DENTAL'],
  death: ['{name}, {job}, DIES AT {age}', 'TANK MOURNS {name}', 'OBITUARY: {name} "LOVED SWIMMING"'],
  tv: ['{show} RATINGS SOAR IN TANK DEMO', 'CRITICS: {show} "CHANGED HOW I SWIM"', 'TV BLAMED FOR {trait} YOUTH'],
  escape: ['{name} CLEARS THE RIM! WHEREABOUTS UNKNOWN', 'GREAT ESCAPE: {name} LEAVES TANK FOR "THE CARPET"'],
  plan: ['SOURCES: FISH "STARING AT THE LID A LOT"', 'SUSPICIOUS DIAGRAM FOUND BEHIND CASTLE', 'ESCAPE RUMOURS "TOTALLY BASELESS", SAYS FISH LOOKING AT LID'],
  nervous: ['TANK ON EDGE AFTER WAVE OF GLASS TAPPING', 'FRY BORN WITH SPIKES "JUST IN CASE"'],
  philosopher: ['FISH ASKS "IF A FLAKE FALLS AND NO ONE EATS IT"', 'PHILOSOPHY BOOM AMONG UNSUPERVISED FISH'],
} as const;

export const thoughts = {
  philosopher: [
    'what is a tank, if not a larger fish?',
    'am i swimming or is the water moving?',
    'the castle is empty. like me.',
    'we circle. we always circle.',
    'the human watches. who watches the human?',
    'is gravel just tiny mountains that gave up?',
    'i have been to the left side. it is the same.',
    'my memory is 3 seconds. i choose joy.',
  ],
  nervous: ['did you hear that', 'TAP. TAP. TAP. why', 'i am not jumpy you are jumpy', 'stay calm stay calm', 'nobody tap'],
  hungry: ['lunch?', 'is it flake o\'clock', 'i would eat the gravel', 'hungry', 'feeeed'],
  dirty: ['it smells in here', 'i can taste the water', 'cough'],
  manager: ['let\'s circle back', 'take this offline', 'per my last bubble', 'synergy!', 'great question', 'let\'s bubble up on that'],
  meeting: ['agreed', '+1', 'can you see my slides', 'you\'re on mute', 'action item'],
  strike: ['NO FOOD NO FINS', 'UNION STRONG', 'clean water now', 'we want flakes'],
  plan: ['the lid... the lid', 'step 3: the carpet', 'it worked on the show', 'just keep planning'],
  happy: ['nice', 'love it here', 'blub', 'great water today', 'wheee'],
  tv: ['shh, it\'s on', 'this show gets me', 'take notes'],
} as const;

export const tvThoughts: Record<string, readonly string[]> = {
  escape: ['look at them GO', 'uphill. in water. legends', 'that could be us', 'taking notes on the jumping part'],
  kelp: ['ooh, technique', 'so that\'s how you eat glass', 'chef\'s kiss', 'i could do that'],
  synergy: ['what a great team', 'look at that alignment', 'they all face the same way. inspiring', 'circle back... in a circle'],
  shark: ['NOPE', 'turn it off turn it off', 'he\'s just misunderstood', 'i\'m not scared you\'re scared'],
  lofi: ['so calm', 'mmm, coral', 'this is my happy place', 'vibes'],
  catch: ['where are they taking them', 'is that... a net', 'why is everyone so quiet', 'change the channel please'],
  cook: ['is that... gerald?', 'why is it sizzling', 'i have so many questions', 'i don\'t like this show', 'what is a "lemon butter"'],
};

export const obitKnownFor: Record<string, readonly string[]> = {
  nervous: ['flinching at every tap on the glass', 'an unmatched talent for hiding behind the heater', 'never once relaxing'],
  philosopher: ['asking what the castle meant', 'long silences near the gravel', 'the question "but is it really water?"'],
  scheming: ['staring at the lid for hours', 'a diagram nobody else understood', 'big dreams of the carpet'],
  'into cooking': ['keeping the glass spotless', 'a refined palate for algae'],
  'very corporate': ['never missing a meeting', 'using "synergy" in a sentence, correctly, once'],
  jumpy: ['a lifelong fear of sharks, which was reasonable'],
  chill: ['radiating calm', 'swimming slowly on purpose'],
  haunted: ['refusing to go near anything net-shaped', 'warning the young about boats'],
  'existentially worried': ['an unhealthy interest in lemon butter', 'asking where the others went'],
  default: ['swimming, mostly', 'being a fish, professionally', 'eating flakes with real commitment', 'a beautiful left turn'],
};
export const obitClosers = [
  'In lieu of flowers, the family asks for flakes.',
  'A moment of silence will be held near the bubbler.',
  'Their desk will not be cleared, because fish do not have desks.',
  'Management sends its regrets and a reminder about the new parking policy.',
  'They swam so the rest of us could swim slightly more.',
];

export const reviewComments: Record<number, readonly string[]> = {
  1: ['Swims in circles, but not enough circles.', 'Has been seen eating gravel during core hours.', 'Needs to work on "being present". And "being a fish".'],
  2: ['Inconsistent bubble output.', 'Meets some expectations, mostly the low ones.', 'Talented, but keeps facing the wall.'],
  3: ['A solid, forgettable quarter.', 'Fine. Swims. Eats. Fine.', 'Meets expectations. We had low expectations.'],
  4: ['Strong fin work. Great team player.', 'Consistently attends meetings, often on purpose.', 'Excellent flake-to-output ratio.'],
  5: ['A role model. Promoted.', 'Exceeds expectations. Exceeds the tank, almost.', 'Rare talent. Swims in BOTH directions.'],
};

export const partyThoughts = ['🎉', 'woo!', 'is there cake', 'secret santa got me a pebble', 'this is the best party', 'dance with me', 'who invited the snail'];
