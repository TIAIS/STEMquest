const ATTRS = ['MASS', 'DIST', 'TIME', 'CRNT'];
const START = { attr: 5, hp: 300, mp: 20, tokens: 500, items: { Glucose: 3, Battery: 3, Catalyst: 1 } }, PER_LEVEL = { points: 3, own: 1, hp: 50, mp: 0 };
const PARTY = [
  { name: 'Newton', role: 'MASS', best: 'MASS', row: 'front' }, { name: 'Einstein', role: 'TIME', best: 'TIME', row: 'back' },
  { name: 'Tesla', role: 'CRNT', best: 'CRNT', row: 'front' }, { name: 'Galilei', role: 'DIST', best: 'DIST', row: 'back', joins: 3 },
  { name: 'Noether', role: 'MASS', row: 'back', joins: 5, trait: { hitMp: 2 }, about: 'Noether gains 2 MP from every enemy hit' },
  { name: 'Pauli', role: 'DIST', row: 'back', trait: { aim: 4 / 3, physical: 1.4 }, about: 'Enemies pick Pauli a third more often. Pauli has 40% more physical defence' },
  { name: 'Euler', role: 'TIME', row: 'back', trait: { magicMp: -2, minMp: 1 }, about: 'Magic costs Euler 2 MP less, Cast too, but never less than 1 MP' },
  { name: 'Curie', role: 'CRNT', row: 'back', joins: 4, trait: { magicTaken: .5 }, about: 'Curie takes half damage from magic' },
  { name: 'Euclid', role: 'DIST', row: 'back', joins: 1, trait: { lane: .4 }, get about() { return `Euclid does ${Math.round(this.trait.lane * 100)}% more damage in the same lane, not just ${Math.round(LANE.bonus * 100)}%`; } },
  { name: 'Tao', role: 'TIME', row: 'back', joins: 8, secret: true, trait: { prime: 2 }, get about() { return `On turn 2, 3, 5, 7, 11 and every other prime, the attacks and abilities of Tao do ${this.trait.prime === 2 ? 'double' : this.trait.prime + ' times the'} damage`; } },
  { name: 'Erdős', role: 'CRNT', row: 'back', joins: 6, added: true, trait: { meter: 1.5 }, get about() { return `Attacks by Erdős and hits he takes fill the meter for Collaborate ${Math.round((this.trait.meter - 1) * 100)}% more`; } },
  { name: 'Archimedes', role: 'MASS', row: 'front', joins: 0, added: true, trait: { reach: 1 }, about: 'From the front row, Strike and the physical abilities of Archimedes do full damage to enemies in the rear row too, not half' },
  { name: 'Alhazen', role: 'DIST', row: 'back', joins: 2, added: true, trait: { light: .1 }, get about() { return `An enemy Alhazen hits takes ${Math.round(this.trait.light * 100)}% more damage from the rest of the party until his next turn`; } },
  { name: 'Guber', role: 'CRNT', row: 'back', joins: 7, added: true, trait: { item: .5 }, about: 'Items take Guber half the time, so her next turn comes sooner' }
];
const roleOf = c => PARTY.find(p => p.name === c.name).role;
const traitOf = u => PARTY.find(p => p.name === u.name)?.trait || {};
const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const turnOf = u => (u.turns || 0) + 1;
const nextPrime = n => { while (!isPrime(n)) n++; return n; };
const primed = u => { const { prime } = traitOf(u); return prime && isPrime(turnOf(u)) ? prime : 1; };
const BEST = { bonus: .2, speed: .15 };
const exact = x => Math.round(x * 1000) / 1000;
const GEAR_SLOTS = 2;
const GEAR = {
  coat: { name: 'Lab Coat', stars: 1, start: 1, hp: .1 },
  capacitor: { name: 'Capacitor', stars: 1, start: 1, mp: 5 },
  weight: { name: 'Counterweight', stars: 1, start: 1, MASS: .1 },
  telescope: { name: 'Telescope', stars: 1, start: 1, DIST: .1 },
  stopwatch: { name: 'Stopwatch', stars: 1, start: 1, TIME: .1 },
  coil: { name: 'Copper Coil', stars: 1, start: 1, speed: .05 },
  apron: { name: 'Lead Apron', stars: 2, of: 'coat', hp: .15 },
  supercap: { name: 'Supercapacitor', stars: 2, of: 'capacitor', mp: 8 },
  flywheel: { name: 'Flywheel', stars: 2, of: 'weight', MASS: .15 },
  radio: { name: 'Radio Telescope', stars: 2, of: 'telescope', DIST: .15 },
  chronometer: { name: 'Chronometer', stars: 2, of: 'stopwatch', TIME: .15 },
  silver: { name: 'Silver Coil', stars: 2, of: 'coil', speed: .08 },
  dynamo: { name: 'Dynamo', stars: 2, gain: 1, tag: '+1 MP per hit', about: 'Every plain Strike or Throw gives 1 more MP. Abilities do not' },
  superconductor: { name: 'Superconductor', stars: 2, cast: 1, tag: 'Cast 1 MP', about: `Cast costs 1 MP instead of 2` },
  lens: { name: 'Lens', stars: 1, lane: .2, tag: '+20% same lane', about: 'Attacks on an enemy in the same lane do 20% more damage, not just 10%' },
  mirror: { name: 'Mirror', stars: 2, mirror: .2, tag: 'Reflects magic', about: '20% of the damage from every magic hit goes back to the enemy instead' },
  compass: { name: 'Geometric Compass', stars: 1, circle: .4, tag: 'Hits near lanes', about: 'Strike and Throw also hit enemies in the lanes just above and below the target, at 40%' },
  thermoscope: { name: 'Thermoscope', stars: 2, low: .2, tag: '+20% at low HP', about: 'All attacks do 20% more damage while you have less than half of your HP' },
  flask: { name: 'Oxygen Flask', stars: 2, breath: 1, tag: 'Survives one hit', about: 'Once in each battle, a hit that would make you fall leaves you with 1 HP instead' },
  balance: { name: 'Precision Balance', stars: 3, even: 1, tag: 'Evens defence', about: 'The higher of your physical and magic defence counts against every attack' },
  geiger: { name: 'Geiger Counter', stars: 2, twice: .15, tag: '15% double hit', about: 'Every hit with an attack or an ability has a 15% chance to do double damage. Units for Collaborate do not' },
  hotel: { name: 'Hilbert’s Hotel Key', stars: 3, room: 1, tag: 'A third ability', about: 'There is always room for one more: its wearer has a place for a third ability. When the key goes, so does the third ability' },
  rocket: { name: 'Korolev’s Rocket', stars: 2, far: .3, tag: '+30% rear–rear', about: 'Throw and physical abilities do 30% more damage when both you and the target stand in the rear row' },
  dewar: { name: 'Dewar Flask', stars: 1, longer: .5, tag: 'Effects +50%', about: 'Good effects on its wearer last 50% longer: Limit and the effects of units for Collaborate' },
  slide: { name: 'Slide Rule', stars: 2, pierce: 1 / 3, tag: '−33% defence', about: 'Exact calculations. Your attacks and abilities count only two thirds of an enemy’s defence. Units for Collaborate do not' },
  tape: { name: 'Punched Tape', stars: 2, tape: 1, tag: 'First ability ×2', about: 'The first ability that does damage in each battle is carried out twice, for the same MP. Only the damage comes twice, not MP, delays or moves' },
  qubit: { name: 'Qubit', stars: 2, lowest: 1, tag: 'Lowest defence', about: 'It is two things at once. Your attacks and abilities count the lower of an enemy’s physical and magic defence. Units for Collaborate do not' },
  offswitch: { name: 'Off Switch', stars: 2, off: 1, tag: 'Stops one attack', about: 'Once in each battle, the first attack that would hit the whole party is switched off. It works for everyone, while its wearer stands' },
  lever: { name: 'Archimedes’ Lever', short: 'Lever', stars: 3, boss: 0, phys: .5, tag: '+50% physical', about: 'Physical abilities do 50% more damage. Strike and Throw do not' },
  astrolabe: { name: 'Hypatia’s Astrolabe', short: 'Astrolabe', stars: 3, boss: 1, lasts: 3, tag: 'Effects ×3', about: 'Your Square root and Limit last three times as long, and cost half as much MP' },
  camera: { name: 'Camera Obscura', stars: 3, boss: 2, image: .15, tag: '15% image', about: 'When someone else in the party hurts an enemy with an ability, an image of it does 15% of that damage once more' },
  dialogue: { name: 'Galilei’s Dialogue', short: 'Dialogue', stars: 3, boss: 3, varied: 1, tag: 'Vary for ×2', about: 'An ability does double damage if the last ability you used was another one' },
  treatise: { name: 'Lavoisier’s Treatise', short: 'Treatise', stars: 3, boss: 4, thrift: .5, tag: 'Half MP for hits', about: 'Your abilities that do damage cost half as much MP' },
  theorem: { name: 'Noether’s Theorem', short: 'Theorem', stars: 3, boss: 5, shared: .5, tag: 'Get 50% too', about: 'When you use Addition, Limit, Glucose or Battery on someone else, you get half of it too. For Limit that is half of the turns' },
  phase: { name: 'Landau’s Phase Transition', short: 'Phase Transition', stars: 3, boss: 6, melt: .25, tag: 'MP at new phase', about: 'Each time a boss changes phase, you get back 25% of your max MP' },
  memory: { name: 'Clementina’s Memory', short: 'Memory', stars: 3, boss: 7, learns: [.2, .4, .6], tag: '+20, 40, 60%', about: 'Your abilities that do damage do 20% more the first time, 40% the second and 60% the third. Then it starts over' },
  source: { name: 'Open Source', stars: 3, boss: 8, of: 'hotel', source: 1, tag: 'Copies an ability', about: 'Gives you one more choice in battle, Open Source. For 1 MP it uses the ability that someone in the party used last, with your own attributes. It cannot copy Addition or Average. Cannot be worn with Hilbert’s Hotel Key' },
  jar: { name: 'Leyden Jar', stars: 3, charge: 50, prize: true, tag: 'Meter from 50%', about: 'Every battle starts with the meter for Collaborate at least half full. It works for the whole party. Won in Boss rush' }
};
const BOSS_GEAR = Object.keys(GEAR).filter(id => GEAR[id].boss !== undefined);
const bossGift = g => BOSS_GEAR.filter(id => g.worlds[GEAR[id].boss] >= WORLDS[GEAR[id].boss].stages.length && !g.gear[id]).map(id => { g.gear[id] = 1; return id; });
const kindOf = id => GEAR[id]?.of || id;
const clash = (c, k, id, of = 'gear') => c[of].find((x, i) => x && i !== k && kindOf(x) === kindOf(id));
const worn = c => c.bare ? [] : c.gear || [];
const gearSum = (c, stat) => worn(c).reduce((s, id) => s + (GEAR[id]?.[stat] || 0), 0);
const wearers = (g, id, of = 'gear') => g.chars.filter(c => c[of].includes(id));
const spare = (g, id, of = 'gear') => g[of][id] - wearers(g, id, of).length;
const takesFrom = (g, c, id, of = 'gear') => { const l = wearers(g, id, of).filter(x => x !== c); return spare(g, id, of) > 0 ? null : l.find(x => x.out) || l[0]; };
function equip(g, c, k, id, of = 'gear') {
  if (id && (!g[of][id] || clash(c, k, id, of))) return false;
  if (id && c[of][k] !== id) { const from = takesFrom(g, c, id, of); if (from) from[of][from[of].indexOf(id)] = null; }
  c[of] = Array.from({ length: of === 'gear' ? GEAR_SLOTS : slotsOf(c) }, (_, i) => i === k ? id : c[of][i] ?? null);
  if (of === 'gear') g.chars.forEach(fitSkills);
  return true;
}
const slotsOf = c => SLOTS + Math.min(1, gearSum(c, 'room'));
const fitSkills = c => { if (c.skills.length > slotsOf(c)) c.skills = c.skills.slice(0, slotsOf(c)); };
const fullAttrs = c => Object.fromEntries(ATTRS.map(k => [k, exact(c.a[k] * (1 + (k === c.best && k !== 'CRNT' ? BEST.bonus : 0) + gearSum(c, k)))]));
const BASE_SPEED = 30;
const SCALE = 10, LUCK = { spread: .05 };
const CHARGE = { light: 30, normal: 60, heavy: 90 };

const ATTACKS = {
  Strike: { attr: 'MASS', kind: 'physical', dealt: { front: 1, back: .5 }, taken: { front: 1, back: .5 }, power: 1, charge: CHARGE.normal, about: 'Close-range attack' },
  Throw: { attr: 'DIST', kind: 'physical', dealt: { front: .6, back: .8 }, taken: { front: 1, back: 1 }, power: 1, charge: CHARGE.normal, about: 'Long-range attack' },
  Cast: { attr: 'TIME', kind: 'magic', dealt: { front: 1, back: 1 }, taken: { front: 1, back: 1 }, power: 1, charge: CHARGE.normal, mp: 2, about: 'Magic attack' }
};
const METER = { full: 100, deal: 4, take: 4, cost: 20 };
const REGAIN = { turn: 2, upTo: 5, hit: 1 };
const SLOTS = 2;
const SKILL_START = ['Quick math', 'Push', 'Pull', 'Cover', 'Exponential', 'Addition'];
const magic = { kind: 'magic', dealt: ATTACKS.Cast.dealt, taken: ATTACKS.Cast.taken, attr: 'TIME', target: 'enemy', charge: CHARGE.normal };
const physical = { byRow: { front: 'Strike', back: 'Throw' }, target: 'enemy', power: 1, charge: CHARGE.normal };
const ABILITIES = {
  'Quick math': { ...physical, power: .85, charge: 40, mp: 2, short: 'Hit at 85%, next turn comes sooner', about: 'Physical attack at 85%, but your turn comes back sooner' },
  'Double hit': { ...physical, power: .85, second: true, mp: 4, short: 'Hit at 85%, then a random enemy', about: 'Physical attack at 85%, then another at 85% on a random enemy' },
  Pull: { ...physical, from: 'back', before: true, mp: 3, short: 'Hit and drag an enemy to the front', about: 'Drags an enemy from the rear row to the front, then hits it with a physical attack. A boss takes one turn from there, then goes back' },
  Push: { ...physical, from: 'front', mp: 3, short: 'Hit and knock an enemy to the rear', about: 'Physical attack that knocks an enemy from the front row to the rear. A boss takes one turn from there, then goes back' },
  'Collab strike': { ...physical, meter: 2, mp: 2, short: `Hit that adds ${2 * METER.deal}% to the meter`, about: `Physical attack that adds ${2 * METER.deal}% to the meter for Collaborate instead of ${METER.deal}%, while it is filling` },
  Recoil: { ...physical, costHp: .2, gain: 4, short: 'Hit that turns your HP into MP', about: 'Physical attack at 100%. Costs 20% of your max HP and gives you 4 MP. Not possible if you would fall' },
  Resonance: { ...physical, echo: .75, mp: 5, short: 'Hit, +75% per ally who hit it too', about: 'Physical attack at 100%, and 75% more for each ally who has hit the same enemy since your last turn. At most 325%' },
  'Angular momentum': { ...physical, power: .5, spin: .25, mp: 5, brief: 'Ang. momentum', short: 'Spins through a row, faster each hit', about: 'Physical attack on every enemy in one row that spins up: 50% on the first, then 75%, 100% and 125%. The one you choose is hit last' },
  Cover: { kind: 'physical', target: 'self', cover: true, mp: 3, charge: CHARGE.normal, short: 'Take the hits aimed at an ally', about: 'Until your next turn, you take every attack aimed at a single ally. Attacks on the whole party still hit everyone' },
  Exponential: { ...magic, power: .5, climb: [1, 2, 4, 8], mp: 1, short: 'Doubles each time in a row', about: 'Magic attack that doubles each time in a row you use it: 50%, 100%, 200%, 400%. After 400% it starts over' },
  Summation: { ...magic, target: 'enemies', power: .6, mp: 5, short: 'Hits every enemy at 60%', about: 'Magic attack at 60% on every enemy' },
  Derivative: { ...magic, power: .5, push: CHARGE.normal, bossPush: CHARGE.light, mp: 4, short: 'Hit at 50% that delays an enemy', about: 'Magic attack at 50% that also delays the enemy’s next turn, once per turn it takes. Bosses are delayed half as long' },
  Integral: { ...magic, power: .35, over: 5, mp: 4, short: 'Hurts an enemy on its next 5 turns', about: 'Magic attack that does 35% at the start of each of the enemy’s next 5 turns, 175% in all. Used again on the same enemy it starts over' },
  'Chain rule': { ...magic, power: 1, chain: [.75, .5], mp: 5, short: 'Hits, then jumps to two more', about: 'Magic attack at 100% that jumps to the nearest enemy at 75%, and from there to a third at 50%' },
  'Square root': { target: 'enemy', turns: 10, defence: .5, mp: 4, charge: CHARGE.light, short: 'Halves an enemy’s defence', about: 'Halves an enemy’s defence for 10 turns' },
  Limit: { target: 'ally', turns: 25, cap: .1, mp: 4, charge: CHARGE.light, short: 'Caps each hit on an ally', about: 'For 25 turns, no hit takes more than 10% of an ally’s max HP' },
  Substitution: { kind: 'magic', target: 'self', costHp: .2, gain: 4, charge: CHARGE.light, short: 'Turns your HP into MP', about: 'Replaces 20% of your max HP with 4 MP. Not possible if you would fall' },
  Induction: { kind: 'magic', target: 'ally', other: true, costHp: .2, gain: 4, charge: CHARGE.light, short: 'Turns your HP into MP for an ally', about: 'Costs 20% of your max HP and gives another ally 4 MP. Not possible if you would fall' },
  Addition: { target: 'ally', heal: .45, mp: 8, charge: CHARGE.normal, short: 'Heals an ally, more with TIME', about: 'Heals an ally. The more TIME you have, the more it heals' },
  Average: { target: 'party', heal: .225, mp: 12, charge: CHARGE.normal, short: 'Heals everyone, more with TIME', about: 'Heals everyone standing, half as much as Addition. The more TIME you have, the more it heals' }
};
const COLLAB = { join: CHARGE.light, joinExecute: CHARGE.normal, execute: CHARGE.light, turns: 25 };
const UNITS = {
  Area: { exp: [0, 2, 0, 0], stat: 'physical defence', max: 3 },
  Volume: { exp: [0, 3, 0, 0], stat: 'magic defence', max: 3 },
  Frequency: { exp: [0, 0, -1, 0], stat: 'speed', max: 1.2, self: true },
  Velocity: { exp: [0, 1, -1, 0], stat: 'speed', max: .8 },
  Acceleration: { exp: [0, 1, -2, 0], stat: 'physical damage', max: 1 },
  Charge: { exp: [0, 0, 1, 1], mp: .3, max: 1 },
  'Absorbed dose': { exp: [0, 2, -2, 0], dose: .5 * SCALE },
  Intensity: { exp: [1, 0, -3, 0], stat: 'magic damage', max: 1 },
  Momentum: { exp: [1, 1, -1, 0], kind: 'physical', power: 1.2, all: true },
  Force: { exp: [1, 1, -2, 0], kind: 'physical', power: 4, most: true },
  Energy: { exp: [1, 2, -2, 0], heal: true, max: .2, mp: .2 },
  Power: { exp: [1, 2, -3, 0], regen: true, max: .03 },
  Pressure: { exp: [1, -1, -2, 0], stat: 'less defence', max: 2, foes: true },
  Voltage: { exp: [1, 2, -3, -1], kind: 'magic', power: 16, most: true },
  'Electric field': { exp: [1, 1, -3, -1], kind: 'magic', power: 3, all: true },
  'Magnetic flux': { exp: [1, 2, -2, -1], stat: 'reflect', max: 1 },
  'Magnetic field': { exp: [1, 0, -2, -1], stat: 'slow', max: 1, foes: true }
};
const BOSS_XP = 5, MINI_XP = 6;
const LANES = 4, LANE = { bonus: .1, aim: .5 };
const GUARD = .5;
const FLEE = { cost: .1, active: true }, fleeCost = () => FLEE.active ? FLEE.cost : 0;
const REST = { hp: .5, mp: .5 };
const MAX_ITEMS = 9;
const ITEMS = {
  Glucose: { about: 'Restores 30% of max HP', drop: .3, price: 50 },
  Battery: { about: 'Restores 30% of max MP', drop: .15, price: 50 },
  Catalyst: { about: 'Revives a fallen ally with 25% HP', drop: .05, price: 100 }
};
const TOKENS = { base: 10, boss: 5, first: 4 };
const SHOP = { after: 3, prices: [500, 1000, 2000], tiers: { 1: .5, 2: 1, 3: 2 }, skills: {
  Addition: 3, Average: 3, Derivative: 2,
  Exponential: 2, 'Double hit': 2, 'Quick math': 2, 'Square root': 2, Limit: 2, Summation: 2, 'Collab strike': 2,
  Pull: 1, Cover: 1, Push: 1, Recoil: 1, Substitution: 1, Induction: 1,
  Integral: 2, 'Chain rule': 2, 'Angular momentum': 2, Resonance: 3
} };
const BOSS_MOVES = {
  Gravity: { ...ATTACKS.Strike, from: 'back', before: true, power: .8 },
  Radiation: { ...ATTACKS.Cast, mp: 0, power: .8, hot: 1.6, hotFrom: .3 },
  'Gather mass': { warns: true, charge: CHARGE.normal, says: 'gathers mass. Next it hits everyone.' },
  Collapse: { ...ATTACKS.Strike, target: 'enemies', power: 2, loud: true },
  Pillage: { ...ATTACKS.Strike, power: 1 },
  Bluster: { ...ATTACKS.Strike, power: 1 },
  'Throw Drone': { ...ATTACKS.Throw, dealt: { front: 1, back: 1 }, power: 2.2, about: 'A drone flies at one character, in either row' },
  'Trample the circles': { ...ATTACKS.Strike, power: .8, clears: true },
  'Draw sword': { warns: true, charge: CHARGE.normal, says: 'draws his sword. Next he strikes the one with the least HP.' },
  'Final blow': { ...ATTACKS.Strike, power: 3, weakest: true, loud: true },
  Sermon: { charge: CHARGE.normal, followers: true, turns: 12, stat: 'physical damage', value: .5, says: 'preaches, but no one is left to listen.' },
  Torch: { ...ATTACKS.Cast, mp: 0, power: .7 },
  'Pick up stones': { warns: true, charge: CHARGE.normal, says: 'has the crowd pick up stones. Next they hit everyone.' },
  Stoning: { ...ATTACKS.Throw, dealt: { front: 1, back: 1 }, target: 'enemies', power: 1.2, loud: true },
  'Lash out': { ...ATTACKS.Strike, power: 1 },
  'Lock up': { charge: CHARGE.normal, locks: 2, turns: 10, instead: 'Swing the keys' },
  'Swing the keys': { ...ATTACKS.Strike, power: 1.6 },
  'Open the gates': { warns: true, charge: CHARGE.normal, says: 'opens the gates of the dam. Next the water hits everyone, and the front row the hardest.' },
  Flood: { ...ATTACKS.Strike, dealt: { front: 1, back: 1 }, target: 'enemies', power: 2.6, loud: true },
  'Swing the chain': { ...ATTACKS.Strike, power: 1.6 },
  'Forbidden Books': { charge: CHARGE.normal, forbids: true, turns: 8, instead: 'Decree' },
  Decree: { ...ATTACKS.Cast, mp: 0, power: 1.3 },
  'Read the charges': { warns: true, charge: CHARGE.heavy, says: 'reads the charges. Next comes the Sentence. Those who Defend go free.' },
  Sentence: { ...ATTACKS.Cast, mp: 0, taken: { front: 1, back: 1 }, target: 'enemies', power: 3, loud: true, spares: true },
  Accuse: { charge: CHARGE.normal, accuses: true, turns: 10 },
  Verdict: { ...ATTACKS.Cast, mp: 0, power: 2 },
  'Raise the Blade': { warns: true, charge: CHARGE.heavy, raises: 1 },
  'Falling Blade': { ...ATTACKS.Strike, dealt: { front: 1, back: 1 }, taken: { front: 1, back: 1 }, target: 'lanes', power: 5, loud: true, instead: 'Verdict' },
  Dismissal: { charge: CHARGE.normal, dismisses: true, instead: 'Harangue' },
  Harangue: { ...ATTACKS.Cast, mp: 0, power: 1 },
  'Rouse the students': { charge: CHARGE.normal, lights: true, instead: 'Harangue' },
  Blaze: { ...ATTACKS.Cast, mp: 0, taken: { front: 1, back: 1 }, target: 'enemies', power: .2, grows: .1 },
  Boycott: { charge: CHARGE.normal, boycotts: true, turns: 8 },
  Expulsion: { charge: CHARGE.normal, loud: true, dismisses: true, turns: 10, instead: 'Harangue', about: 'Shuts one of the party out for 10 turns, or until he changes phase. Nobody can take the place' },
  'Night List': { charge: CHARGE.normal, lists: 3 },
  Arrest: { ...ATTACKS.Throw, dealt: { front: 1, back: 1 }, power: 1.6, seizes: true, delays: CHARGE.normal, instead: 'Interrogate' },
  Interrogate: { ...ATTACKS.Cast, mp: 0, power: 1.5 },
  Quota: { warns: true, charge: CHARGE.heavy, notes: true },
  Purge: { ...ATTACKS.Throw, dealt: { front: 1, back: 1 }, target: 'enemies', power: 4, loud: true, noted: true },
  Darkroom: { charge: CHARGE.normal, prints: true },
  Retouch: { charge: CHARGE.normal, loud: true, strips: true, turns: 10, instead: 'Interrogate', about: 'The equipment of one character does nothing for 10 turns. Max HP and max MP stay the same' },
  'Tear Gas': { charge: CHARGE.normal, gases: .12, turns: 10 },
  'Sabre Cut': { ...ATTACKS.Strike, taken: { front: 1, back: 1 }, power: 1.5 },
  'Storm the Institute': { ...ATTACKS.Strike, taken: { front: 1, back: 1 }, power: 2.5, smashes: true, loud: true, instead: 'Sabre Cut' },
  'Double File': { charge: CHARGE.normal, accuses: true, together: true, turns: 12 },
  'State of Siege': { charge: CHARGE.normal, loud: true, forbids: 'Collaborate', turns: 8, about: 'Nobody can use Collaborate for 8 turns. What has been started, and the meter, are kept' },
  Scrape: { charge: CHARGE.normal, scrapes: true, power: .9, most: 2, heal: 2 / 3 },
  Pitch: { ...ATTACKS.Cast, mp: 0, taken: { front: 1, back: 1 }, power: .8 },
  Buyout: { ...ATTACKS.Throw, dealt: { front: 1, back: 1 }, power: .5, strips: true, turns: 8, word: 'Bought out' },
  Checkmate: { ...ATTACKS.Strike, taken: { front: 1, back: .75 }, power: 1.1 },
  Assimilate: { ...ATTACKS.Cast, mp: 0, taken: { front: 1, back: 1 }, power: 1.4, drinks: 2 },
  Restructuring: { warns: true, charge: CHARGE.normal, says: 'announces a restructuring. Next it hits everyone.' },
  'Mass Layoffs': { ...ATTACKS.Strike, dealt: { front: 1, back: 1 }, taken: { front: 1, back: 1 }, target: 'enemies', power: 2, loud: true },
  Disrupt: { charge: CHARGE.normal, loud: true, shuffles: true, instead: 'Pitch', about: 'Everyone standing in the party changes places and turns in the turn order with each other' },
  'Erase the proof': { ...ATTACKS.Strike, target: 'enemies', power: .8, loud: true, wipes: true, about: 'Hits everyone and ends every effect on the party' },
  'Burn the scrolls': { ...ATTACKS.Cast, mp: 0, target: 'enemies', power: .5, loud: true, drains: .2, about: 'Hits everyone with magic and takes 20% of max MP from each' },
  'Lights out': { charge: CHARGE.normal, loud: true, locks: 1, all: true, turns: 10, instead: 'Swing the keys', about: 'Locks one ability of everyone in the party for 10 turns' },
  'Coin Sack': { ...ATTACKS.Strike, power: 1 },
  Confiscate: { charge: CHARGE.normal, steals: true },
  Applause: { charge: CHARGE.normal, says: 'has the hall applaud him. Next he rebukes someone hard.' },
  Rebuke: { ...ATTACKS.Cast, mp: 0, power: 1.8, loud: true },
  Uproar: { ...ATTACKS.Cast, mp: 0, target: 'enemies', power: .7 },
  Scold: { ...ATTACKS.Cast, mp: 0, power: 1 },
  Weigh: { ...ATTACKS.Strike, power: 1.3 },
  Report: { ...ATTACKS.Cast, mp: 0, power: .9, pages: .05, most: 20 },
  'Frying Pan': { ...ATTACKS.Strike, power: 1.2 },
  'Dozen Eggs': { ...ATTACKS.Throw, dealt: { front: 1, back: 1 }, power: .45, times: 3, any: true },
  Proof: { ...ATTACKS.Cast, mp: 0, power: 1.3 },
  Remap: { charge: CHARGE.normal, remaps: true, instead: 'Proof' },
  Stretch: { ...ATTACKS.Cast, mp: 0, power: 1, near: .5 },
  'Cold Treatment': { charge: CHARGE.normal, chills: true, stat: 'slow', value: .5, turns: 8 },
  Quackery: { ...ATTACKS.Cast, mp: 0, power: 1.3 },
  Haircut: { ...ATTACKS.Strike, power: 1.3 },
  'Lights On': { ...ATTACKS.Strike, power: 1, wipes: true },
  'Short Back and Sides': { ...ATTACKS.Strike, power: .9, times: 2 },
  Index: { ...ATTACKS.Strike, power: 1.2, drains: .1 },
  Recant: { charge: CHARGE.normal, loud: true, halves: .5, about: 'Takes away half of what is in the meter for Collaborate' },
  'Reign of Terror': { warns: true, charge: CHARGE.heavy, loud: true, raises: 2, about: 'Hangs the blade over two lanes at once' },
  Singularity: { charge: CHARGE.normal, loud: true, swallows: .08, instead: 'Gravity', about: 'Swallows one of the party, who is gone until it has lost 8% of its max HP or changes phase' }
};
const ENEMIES = {
  Boulder: { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Pendulum: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  Spark: { base: [4, 4, 4, 8], grow: [.6, .6, .6, 1.2], row: 'front', uses: { Strike: .5, Cast: .5 } },
  'Black Hole': { boss: true, parting: 'Hawking… was… right…', pace: 1.55, force: 1.95, hp: 9.944, base: [8, 7, 7, 7], grow: [1, .7, .8, .5], row: 'front', rush: { hp: 1.5, hit: .94, alone: 1.35 }, phases: [
    { name: 'Accretion', cycle: ['Gravity', 'Radiation'], rush: ['Gravity', 'Radiation', 'Singularity'], prefers: 'heaviest', about: 'Goes most often for the one with the most MASS. Gravity drags someone to the front row' },
    { name: 'Event Horizon', below: .7, cycle: ['Gravity', 'Gather mass', 'Collapse'], rush: ['Gravity', 'Gather mass', 'Collapse', 'Singularity'], about: 'Collapse hits the whole party. Bring it down to 30% HP before it lands and it never comes' },
    { name: 'Evaporation', below: .3, cycle: ['Radiation'], speed: 1.3, about: '30% faster. Radiation gets stronger the less HP it has left' }
  ], about: 'from 100% HP Gravity and Radiation. From 70% HP Gravity, Gather mass and Collapse. From 30% HP only Radiation, 30% faster and stronger the less HP it has left' },
  Legionary: { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Augur: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  Velite: { base: [4, 5, 3, 8], grow: [.6, .8, .4, 1.2], row: 'front', uses: { Strike: .4, Throw: .6 } },
  'Archimedes’ Slayer': { boss: true, parting: 'I should not… have disturbed… his circles.', pace: 1.45, force: 1.35, hp: 18, rush: { hp: 1.49, hit: 1.43, alone: 1.95 }, base: [9, 7, 5, 6], grow: [1.2, .7, .5, .6], row: 'front', phases: [
    { name: 'Plunderer', cycle: ['Pillage', 'Trample the circles'], rush: ['Pillage', 'Trample the circles', 'Erase the proof'], prefers: 'builders', about: 'Goes most often for those who take part in a collaboration that has been started' },
    { name: 'Executioner', below: .7, cycle: ['Pillage', 'Draw sword', 'Final blow'], rush: ['Pillage', 'Draw sword', 'Final blow', 'Erase the proof'], about: 'Final blow goes for the one with the least HP. Bring him down to 30% HP before it lands and it never comes' },
    { name: 'Desperate', below: .3, cycle: ['Pillage'], rush: ['Pillage', 'Pillage', 'Erase the proof'], prefers: 'weakest', speed: 1.3, about: '30% faster, and goes most often for the one with the least HP' }
  ], about: 'from 100% HP Pillage and Trample the circles, which wipes out a collaboration that has been started. From 70% HP Pillage, Draw sword and Final blow. From 30% HP only Pillage, but 30% faster' },
  Rioter: { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Zealot: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  'Stone Thrower': { base: [3, 6, 3, 8], grow: [.4, 1, .4, 1.2], row: 'front', uses: { Strike: .2, Throw: .8 } },
  'Peter the Lector': { boss: true, parting: 'We silenced her… Why do they still say her name?', pace: 1.55, force: 1.95, hp: 15, rush: { hp: 1.01, hit: .94, alone: 1.85 }, base: [6, 7, 8, 6], grow: [.7, .8, 1, .5], row: 'back', follows: 'Rioter', leave: 'The crowd runs away.', phases: [
    { name: 'Preacher', cycle: ['Sermon', 'Torch'], rush: ['Sermon', 'Torch', 'Burn the scrolls'], about: 'Sermon makes his Rioters hit 50% harder. Without them it does nothing' },
    { name: 'Agitator', below: .7, cycle: ['Torch', 'Pick up stones', 'Stoning'], rush: ['Torch', 'Pick up stones', 'Stoning', 'Burn the scrolls'], calls: 2, about: 'On each of his turns a new Rioter comes if one has fallen. Stoning hits the whole party. Bring him down to 30% HP before it lands and it never comes' },
    { name: 'Abandoned', below: .3, cycle: ['Lash out', 'Torch'], rush: ['Lash out', 'Torch', 'Burn the scrolls'], prefers: 'magic', alone: true, row: 'front', speed: 1.3, power: 1.25, about: 'The crowd has left him. 30% faster, 25% stronger, in the front row, and goes most often for those who carry a magic ability' }
  ], about: 'from 100% HP Sermon, which makes his Rioters hit 50% harder, and Torch. From 70% HP Torch, Pick up stones and Stoning, and he calls in a new Rioter when one has fallen. From 30% HP the crowd leaves him. Then Lash out and Torch, 30% faster and 25% stronger' },
  'Palace Guard': { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  'Court Astrologer': { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  'Desert Rider': { base: [5, 4, 3, 8], grow: [.8, .6, .4, 1.2], row: 'front', uses: { Strike: .8, Throw: .2 } },
  'Alhazen’s Warden': { boss: true, parting: 'He was never mad… was he?', pace: 1.5, force: 1.45, hp: 24, rush: { hp: .74, hit: 1.01, alone: 2.05 }, base: [9, 7, 5, 5], grow: [1.1, .8, .6, .5], row: 'front', phases: [
    { name: 'Jailer', cycle: ['Lock up', 'Swing the keys'], rush: ['Lock up', 'Swing the keys', 'Lights out'], about: 'Lock up locks both abilities of one character for 10 turns, most often the one with the most MP. Attack, items and Collaborate still work' },
    { name: 'Dam keeper', below: .7, cycle: ['Swing the keys', 'Open the gates', 'Flood'], rush: ['Swing the keys', 'Open the gates', 'Flood', 'Lights out'], about: 'Flood hits the whole party, but only half as hard in the rear row. Bring him down to 30% HP before it lands and it never comes' },
    { name: 'Keyless', below: .3, cycle: ['Swing the chain'], prefers: 'front', opens: true, speed: 1.3, power: 1.25, about: 'He has dropped his keys, so every lock is open. 30% faster, 25% stronger, and goes most often for the front row' }
  ], about: 'from 100% HP Lock up, which locks both abilities of one character, and Swing the keys. From 70% HP Swing the keys, Open the gates and Flood. From 30% HP only Swing the chain, 30% faster and 25% stronger' },
  'Swiss Guard': { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Inquisitor: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  Informer: { base: [4, 5, 3, 8], grow: [.6, .8, .4, 1.2], row: 'front', uses: { Strike: .5, Throw: .5 } },
  'Pope Urban VIII': { boss: true, parting: 'And yet… it moves?', pace: 1.75, force: 1.5, hp: 20, rush: { hp: .93, hit: .85, alone: 1.42 }, base: [5, 7, 9, 5], grow: [.5, .8, 1.2, .5], row: 'back', follows: 'Swiss Guard', yields: 'gives up', leave: 'The guards lower their halberds.', phases: [
    { name: 'Censor', cycle: ['Forbidden Books', 'Decree'], rush: ['Forbidden Books', 'Decree', 'Recant'], about: 'Forbidden Books bans what the party used last for 8 turns: physical attacks, magic or Collaborate. Only one of them at a time' },
    { name: 'Judge', below: .7, cycle: ['Decree', 'Read the charges', 'Sentence'], rush: ['Decree', 'Read the charges', 'Sentence', 'Recant'], about: 'Sentence hits the whole party very hard, but does nothing to those who Defend. Bring him down to 30% HP before it lands and it never comes' },
    { name: 'Cornered', below: .3, cycle: ['Decree'], rush: ['Decree', 'Decree', 'Recant'], guards: 2, about: 'Two Swiss Guards take every attack aimed only at him. Attacks that hit every enemy still reach him' }
  ], about: 'from 100% HP Forbidden Books, which bans what the party used last, and Decree. From 70% HP Decree, Read the charges and Sentence, which does nothing to those who Defend. From 30% HP only Decree, behind two Swiss Guards' },
  'National Guard': { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  'Public Accuser': { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  'Sans-culotte': { base: [5, 4, 3, 8], grow: [.8, .6, .4, 1.2], row: 'front', uses: { Strike: .8, Throw: .2 } },
  'Judge Coffinhal': { boss: true, parting: 'Perhaps the Republic… did need scholars.', pace: 1.75, force: 1.8, hp: 34, rush: { hp: .61, hit: .57, alone: 1.25 }, base: [8, 7, 7, 5], grow: [.9, .8, .8, .5], row: 'back', yields: 'is arrested', phases: [
    { name: 'Accuser', cycle: ['Accuse', 'Verdict', 'Verdict'], rush: ['Accuse', 'Verdict', 'Reign of Terror', 'Falling Blade'], about: 'Accuse marks one character for 10 turns. All his attacks go for whoever is marked, so Cover and Defend help' },
    { name: 'Judge', below: .7, cycle: ['Verdict', 'Raise the Blade', 'Falling Blade'], rush: ['Verdict', 'Raise the Blade', 'Falling Blade', 'Reign of Terror', 'Falling Blade'], about: 'Raise the Blade hangs it over one lane. On his next turn it hits whoever stands there very hard, and Cover does not help. Trade places with Move. Bring him down to 30% HP before it falls and it never does' },
    { name: 'Terror', below: .3, cycle: ['Raise the Blade', 'Falling Blade'], rush: ['Reign of Terror', 'Falling Blade'], speed: 1.3, cuts: .04, about: '30% faster, and the blade falls again and again. Each time it also takes 4% of his own max HP' }
  ], about: 'from 100% HP Accuse, which draws all his attacks to one character, and Verdict. From 70% HP Verdict, Raise the Blade and Falling Blade, which hits one lane. From 30% HP only the blade, 30% faster, and each fall hurts him too' },
  Brownshirt: { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Propagandist: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  'Student Agitator': { base: [4, 5, 3, 8], grow: [.6, .8, .4, 1.2], row: 'front', uses: { Strike: .5, Throw: .5 } },
  Bonfire: { hp: 2, fixed: true, only: true, base: [4, 5, 8, 5], grow: [.5, .6, 1.1, .5], row: 'front', cycle: ['Blaze'], yields: 'is put out', about: 'Blaze burns everyone in the party, and gets stronger each time until the fire is put out' },
  'Minister Rust': { boss: true, parting: 'Göttingen has never been… so quiet.', pace: 1.8, force: 2, hp: 23, rush: { hp: .91, hit: .55, alone: 1.09 }, base: [6, 7, 9, 5], grow: [.7, .8, 1, .5], row: 'back', follows: 'Bonfire', yields: 'leaves the city', leave: 'The bonfire burns out.',
    tale: 'A story is told that Rust asked the mathematician David Hilbert if mathematics in Göttingen had suffered. “Suffered? It no longer exists.” Nobody knows his exact words.', phases: [
    { name: 'Dismisser', cycle: ['Dismissal', 'Harangue', 'Harangue'], rush: ['Expulsion', 'Harangue', 'Harangue'], about: 'Dismissal sends one character away until the next phase. Someone who waits may take the place until then' },
    { name: 'Book burner', below: .7, cycle: ['Rouse the students', 'Harangue', 'Harangue'], rush: ['Rouse the students', 'Harangue', 'Expulsion', 'Harangue'], about: 'His students light a bonfire of books. It burns everyone, harder each time. Put it out, or bring him down to 30% HP and it burns out by itself' },
    { name: 'Boycotter', below: .3, cycle: ['Boycott', 'Harangue', 'Harangue'], rush: ['Boycott', 'Harangue', 'Expulsion', 'Harangue'], alone: true, speed: 1.3, about: '30% faster. Under the Boycott nobody can help anyone else, with abilities, items or Cover. Execute any unit with Collaborate and it ends at once' }
  ], about: 'from 100% HP Dismissal, which sends one character away, and Harangue. From 70% HP Harangue, and a bonfire that burns everyone harder each time. From 30% HP Boycott, which keeps everyone from helping each other until you execute a unit, and Harangue, 30% faster' },
  'Prison Guard': { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Interrogator: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  'Secret Agent': { base: [4, 5, 3, 8], grow: [.6, .8, .4, 1.2], row: 'front', uses: { Strike: .4, Throw: .6 } },
  'Commissar Yezhov': { boss: true, parting: 'Don’t cut me… out of the picture…', pace: 1.65, force: 2.25, hp: 21, rush: { hp: .84, hit: .64, alone: 1.5 }, base: [6, 8, 8, 5], grow: [.7, .9, .9, .5], row: 'back', yields: 'is erased from the picture',
    tale: 'Yezhov was shot in 1940. Afterwards he was retouched out of a well-known photograph in which he had walked beside Stalin.', phases: [
    { name: 'Night caller', cycle: ['Night List', 'Arrest', 'Arrest', 'Arrest'], rush: ['Night List', 'Arrest', 'Arrest', 'Arrest', 'Retouch'], about: 'Night List shows the three he will come for, in order. Arrest hits the next one and delays their turn. Cover and Defend help' },
    { name: 'Quota keeper', below: .7, cycle: ['Interrogate', 'Quota', 'Purge'], rush: ['Interrogate', 'Quota', 'Purge', 'Retouch'], about: 'After Quota he writes down everyone who attacks. Purge then hits only them, very hard. Choose who dares to attack. Bring him down to 30% HP before it lands and it never comes' },
    { name: 'Retouched', below: .3, cycle: ['Interrogate', 'Interrogate', 'Darkroom'], rush: ['Interrogate', 'Retouch', 'Darkroom'], copies: 3, speed: 1.3, about: '30% faster. Four of him stand there and only one is real. A copy is gone after one hit. Nobody’s HP shows while a copy is left. Darkroom makes new copies, and they all change places' }
  ], about: 'from 100% HP Night List, which names three characters, and Arrest, which hits and delays them one by one. From 70% HP Interrogate, Quota and Purge, which hits only those who attacked after Quota. From 30% HP he hides among copies of himself, 30% faster' },
  'Baton Officer': { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  'Military Censor': { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  'Gas Trooper': { base: [3, 6, 3, 8], grow: [.4, 1, .4, 1.2], row: 'front', uses: { Strike: .2, Throw: .8 } },
  'General Onganía': { boss: true, parting: 'I had the batons… You had the ideas.', pace: 1.9, force: 1.9, hp: 16, rush: { hp: .9, hit: .61, alone: 1.5 }, base: [9, 7, 5, 6], grow: [1.1, .8, .5, .6], row: 'front', follows: 'Baton Officer', yields: 'loses his power', leave: 'The officers lower their batons.',
    tale: 'After that night 301 researchers left Argentina. Onganía was removed by his own generals in 1970. Clementina worked on until 1971.', phases: [
    { name: 'Raider', cycle: ['Tear Gas', 'Sabre Cut', 'Sabre Cut'], rush: ['Tear Gas', 'Sabre Cut', 'State of Siege', 'Sabre Cut'], about: 'Tear Gas fills the front or the rear row for 10 turns. Everyone who ends a turn there loses 12% of max HP. Move to the other row' },
    { name: 'Machine breaker', below: .7, cycle: ['Sabre Cut', 'Sabre Cut', 'Storm the Institute'], rush: ['Sabre Cut', 'Storm the Institute', 'State of Siege'], prefers: 'ward', ward: true, squad: 2, about: 'He and two Baton Officers go most often for the computer Clementina. Cover, Glucose, Addition and Limit work on her. If she still stands when he is down to 30% HP, the meter for Collaborate is filled. If she breaks, everyone in the party loses 20% of max HP' },
    { name: 'Gauntlet', below: .3, cycle: ['Double File', 'Sabre Cut', 'Sabre Cut'], rush: ['Double File', 'Sabre Cut', 'State of Siege', 'Sabre Cut'], squad: 2, about: 'Double File marks one character for 12 turns, and he and both Baton Officers all go for that one. Cover and Defend help, or defeat the officers' }
  ], about: 'from 100% HP Tear Gas, which fills one of your rows, and Sabre Cut. From 70% HP he and two Baton Officers try to break Clementina, the computer you protect. From 30% HP Double File, which draws every enemy to one character, and Sabre Cut' },
  'Security Robot': { base: [7, 6, 2, 5], grow: [1.2, 1, .2, .6], row: 'front', uses: { Strike: .8, Throw: .2 } },
  Chatbot: { base: [2, 6, 7, 5], grow: [.2, 1, 1.2, .6], row: 'back', uses: { Cast: .8, Throw: .2 } },
  Drone: { base: [4, 5, 3, 8], grow: [.6, .8, .4, 1.2], row: 'front', uses: { Strike: .3, Throw: .7 } },
  'The Founder': { boss: true, pace: 1.5, force: 1.3, duo: true, tale: 'What was taken from the scientists is theirs again.', hp: 4.9, rush: { hp: .65, hit: 1.09, alone: 2.3 }, base: [4, 7, 9, 8], grow: [.4, .8, 1.2, .8], row: 'back', merges: 'The Merger', plain: 'Pitch', phases: [
    { name: 'Visionary', cycle: ['Scrape', 'Pitch'], rush: ['Scrape', 'Pitch', 'Disrupt'], about: 'Scrape copies the ability the party used last. A hit comes back at the party, and healing or protection goes to his own side. Choose what you let him see' },
    { name: 'Sole founder', last: true, cycle: ['Scrape', 'Buyout'], rush: ['Scrape', 'Buyout', 'Disrupt'], about: 'He has taken over Buyout, which hits one character and turns off the equipment for 8 turns. He is fast, but takes less than The Investor' }
  ] },
  'The Investor': { boss: true, pace: 1.5, force: 1.3, duo: true, hp: 6.6, rush: { hp: .65, hit: 1.09, alone: 2.3 }, base: [9, 8, 5, 4], grow: [1.2, .9, .6, .3], row: 'front', merges: 'The Merger', plain: 'Checkmate', phases: [
    { name: 'Shareholder', cycle: ['Buyout', 'Checkmate', 'Checkmate'], rush: ['Buyout', 'Checkmate', 'Checkmate'], about: 'Buyout hits one character and turns off the equipment for 8 turns. Max HP and max MP stay the same' },
    { name: 'Sole owner', last: true, cycle: ['Buyout', 'Scrape'], rush: ['Buyout', 'Scrape', 'Disrupt'], about: 'He has taken over Scrape, which copies the ability the party used last. He is slow, but takes more than The Founder' }
  ] },
  'The Merger': { boss: true, parting: 'We only wanted… to make the world… a better plaaace…', pace: 1.4, force: 1.35, span: 2, trains: .5, hurries: .04, hp: 8.6, rush: { hp: .42, hit: 1.10, alone: 2.3 }, base: [8, 8, 8, 6], grow: [1, .9, 1, .6], row: 'front', plain: 'Assimilate', yields: 'is shut down', phases: [
    { name: 'Training', cycle: ['Assimilate', 'Assimilate', 'Restructuring', 'Mass Layoffs'], rush: ['Assimilate', 'Disrupt', 'Restructuring', 'Mass Layoffs'], about: 'It learns from every attack. The same attribute twice in a row, MASS, DIST or TIME, does only half the damage. It can never learn Collaborate. Assimilate gives it back twice the HP it takes, so Defend or use Cover. In every phase it gets 4% faster for each turn it takes' },
    { name: 'Expansion', below: .7, cycle: ['Scrape', 'Buyout', 'Assimilate', 'Restructuring', 'Mass Layoffs'], rush: ['Scrape', 'Buyout', 'Disrupt', 'Assimilate', 'Restructuring', 'Mass Layoffs'], about: 'It has the attacks of both founders too. Scrape copies the ability the party used last, and Buyout turns off the equipment of one character for 8 turns. It still learns' },
    { name: 'Monopoly', below: .3, speed: 1.3, cycle: ['Restructuring', 'Mass Layoffs', 'Assimilate'], about: 'It is 30% faster, and Mass Layoffs hits the whole party every third turn. It still learns' }
  ] },
  'The Quaestor': { boss: true, mini: true, hp: 9, base: [9, 7, 5, 6], grow: [1.2, .7, .5, .6], row: 'front',
    tale: 'After the fall of the city, Marcellus sent his quaestor to take charge of the king’s treasure.', phases: [
    { name: 'Tax Collector', cycle: ['Coin Sack', 'Confiscate', 'Coin Sack'], about: 'Confiscate takes one of your items. You get it back when you win' },
    { name: 'Empty-handed', below: .4, cycle: ['Coin Sack'], speed: 1.3, about: 'He has dropped his chest, and is 30% faster' }
  ], about: 'from 100% HP Coin Sack, and Confiscate, which takes an item until you win. From 40% HP only Coin Sack, 30% faster' },
  'Hierax': { boss: true, mini: true, hp: 9, base: [5, 7, 9, 6], grow: [.5, .7, 1.2, .6], row: 'back',
    tale: 'Hierax was a teacher, known for leading the applause at the sermons of Bishop Cyril. The prefect had him tortured for it.', phases: [
    { name: 'Applauder', cycle: ['Applause', 'Rebuke'], about: 'After Applause comes Rebuke, a hard hit with magic on one character' },
    { name: 'Rouser', below: .4, cycle: ['Uproar', 'Scold'], about: 'Uproar hits the whole party with magic' }
  ], about: 'from 100% HP Applause and then Rebuke, a hard hit on one character. From 40% HP Uproar, which hits everyone, and Scold' },
  'The Market Inspector': { boss: true, mini: true, hp: 11, base: [9, 7, 5, 6], grow: [1.2, .7, .5, .6], row: 'front',
    tale: 'The inspector is made up, but the markets of Cairo had officials who checked weights and prices.', phases: [
    { name: 'Fair Weights', cycle: ['Weigh'], prefers: 'strongest', about: 'Goes most often for the one with the most HP' },
    { name: 'False Weights', below: .4, cycle: ['Weigh'], prefers: 'weakest', about: 'Goes most often for the one with the least HP' }
  ], about: 'from 100% HP Weigh, most often on the one with the most HP. From 40% HP most often on the one with the least HP' },
  'Melchior Inchofer': { boss: true, mini: true, hp: 9, base: [5, 7, 9, 6], grow: [.5, .7, 1.2, .6], row: 'back',
    tale: 'In 1633 Inchofer wrote a report against Galilei’s book about the Earth and the Sun.', phases: [
    { name: 'Reporter', cycle: ['Report'], about: 'Every Strike, Throw and Cast gives him a page, and each page makes Report 5% stronger, up to 100%. Abilities and Collaborate give him none' },
    { name: 'Prosecutor', below: .4, cycle: ['Report'], power: 1.3, about: '30% stronger, and he still counts the pages' }
  ], about: 'Report, which gets 5% stronger for every Strike, Throw and Cast you use. Abilities and Collaborate do not count. From 40% HP 30% stronger' },
  'The Innkeeper': { boss: true, mini: true, hp: 11, base: [9, 7, 5, 6], grow: [1.2, .7, .5, .6], row: 'front', follows: 'National Guard', leave: 'The guard leaves.',
    tale: 'The mathematician Condorcet was caught at an inn in 1794. The story goes that he gave himself away by ordering an omelette of a dozen eggs.', phases: [
    { name: 'Host', cycle: ['Frying Pan', 'Dozen Eggs'], about: 'Dozen Eggs is three weak hits, each on anyone' },
    { name: 'Alarmed', below: .4, cycle: ['Frying Pan', 'Dozen Eggs'], squad: 1, post: 3, about: 'A National Guard comes to help, and leaves if The Innkeeper falls' }
  ], about: 'from 100% HP Frying Pan, and Dozen Eggs, three weak hits on anyone. From 40% HP a National Guard comes to help' },
  'Oswald Teichmüller': { boss: true, mini: true, hp: 9, base: [5, 7, 9, 6], grow: [.5, .7, 1.2, .6], row: 'back',
    tale: 'In 1933 Teichmüller led the students who boycotted the lectures of Edmund Landau. His own mathematics was about maps that stretch surfaces.', phases: [
    { name: 'Mapper', cycle: ['Proof', 'Remap'], about: 'Remap makes two characters trade places' },
    { name: 'Stretcher', below: .4, cycle: ['Stretch'], about: 'Stretch also hits the lanes beside the target, half as hard' }
  ], about: 'from 100% HP Proof, and Remap, which makes two characters trade places. From 40% HP Stretch, which also hits the lanes beside' },
  'Trofim Lysenko': { boss: true, mini: true, hp: 10, base: [5, 7, 9, 6], grow: [.5, .7, 1.2, .6], row: 'front',
    tale: 'Lysenko became head of the Soviet academy of agriculture in 1938. His promises about chilled seeds were false.', phases: [
    { name: 'Cold Treatment', cycle: ['Cold Treatment', 'Quackery', 'Quackery'], about: 'Cold Treatment makes one character 33% slower for 8 turns' },
    { name: 'Record Harvest', below: .4, cycle: ['Quackery'], regrows: .04, about: 'He gets back 4% of max HP on each of his turns' }
  ], about: 'from 100% HP Cold Treatment, which slows one character, and Quackery. From 40% HP only Quackery, but he gets back 4% of max HP on each turn' },
  'Commissioner Margaride': { boss: true, mini: true, hp: 11, base: [9, 7, 5, 6], grow: [1.2, .7, .5, .6], row: 'front',
    tale: 'Margaride led police raids for public morals under Onganía. Long hair and short skirts were enough to be arrested.', phases: [
    { name: 'Patrol', cycle: ['Haircut', 'Lights On'], about: 'Lights On hits one character and ends every effect on the party' },
    { name: 'Raid', below: .4, cycle: ['Short Back and Sides'], about: 'He hits the same character twice on each turn' }
  ], about: 'from 100% HP Haircut, and Lights On, which ends every effect on the party. From 40% HP Short Back and Sides, two hits on the same character' },
  'Dementia Don': { boss: true, endless: true, pace: 1.6, force: .6, base: [8, 8, 5, 7], grow: [1.1, 1.1, .6, .7], row: 'front', uses: { Bluster: .75, 'Throw Drone': .25 },
    about: 'Bluster hits one character. Now and then he throws a drone instead, which hits more than twice as hard in either row' },
  'The Crawler': { boss: true, mini: true, hp: 11, base: [8, 7, 5, 8], grow: [1, .7, .5, 1], row: 'front',
    tale: 'Programs that gather data from the web are really called crawlers.', phases: [
    { name: 'Indexing', cycle: ['Index'], about: 'Index also takes 10% of max MP from the one it hits' },
    { name: 'Overclock', below: .4, cycle: ['Index'], speed: 1.3, power: 1.3, burns: .05, about: '30% faster and 30% stronger, but it loses 5% of max HP on each of its turns' }
  ], about: 'Index, which also takes 10% of max MP. From 40% HP 30% faster and stronger, but it loses 5% of max HP on each turn' }
};
const ENEMY_HP = { base: 90, perLevel: 25, more: 50 };
const BATTLES = [
  [1, 'Spark'], [1, 'Boulder', 'Spark'], [1, 'Boulder', 'Pendulum'], [1, 'Spark', 'Spark', 'Pendulum'], [1, 'Boulder', 'Boulder', 'Pendulum'],
  [2, 'Spark', 'Boulder', 'Spark'], [2, 'Boulder', 'Pendulum', 'Pendulum'], [2, 'Boulder', 'Spark', 'Spark', 'Pendulum'],
  [3, 'Boulder', 'Spark', 'Pendulum'], [3, 'Boulder', 'Boulder', 'Pendulum', 'Pendulum'],
  [4, 'Black Hole']
];
const L = 'Legionary', A = 'Augur', V = 'Velite', RI = 'Rioter', Z = 'Zealot', S = 'Stone Thrower', G = 'Palace Guard', C = 'Court Astrologer', D = 'Desert Rider', SG = 'Swiss Guard', Q = 'Inquisitor', N = 'Informer', NG = 'National Guard', PA = 'Public Accuser', SC = 'Sans-culotte', BS = 'Brownshirt', PR = 'Propagandist', ST = 'Student Agitator', PG = 'Prison Guard', IN = 'Interrogator', SA = 'Secret Agent', BO = 'Baton Officer', MC = 'Military Censor', GT = 'Gas Trooper', RO = 'Security Robot', CB = 'Chatbot', DR = 'Drone';
const COMMON = ['flywheel', 'radio', 'chronometer', 'silver', 'apron', 'supercap'];
const WORLDS = [
  { name: 'Syracuse', scene: 'syracuse', year: '212 BC', about: 'Ancient Greece. Party level 1–3.', sells: [...COMMON], teaches: ['Collab strike', 'Limit'], stages: [
    { name: 'Harbour', lvl: 1, foes: [V, L, V, A, A] },
    { name: 'City Wall', lvl: 1, foes: [V, L, V], then: [L, V, A] },
    { name: 'Agora', lvl: 2, foes: ['The Quaestor'] },
    { name: 'Workshop', lvl: 2, foes: [L, V, A], then: [L, A, L] },
    { name: 'Archimedes’ Street', lvl: 3, foes: [L, V, A], then: [L, L, A] },
    { name: 'Archimedes’ Slayer', lvl: 3, foes: ['Archimedes’ Slayer'] }
  ] },
  { name: 'Alexandria', scene: 'alexandria', year: '415', about: 'Roman Egypt. Party level 4–6.', sells: ['dynamo', 'superconductor', ...COMMON], teaches: ['Double hit', 'Summation'], stages: [
    { name: 'Lighthouse', lvl: 4, foes: [S, RI, S, Z, Z] },
    { name: 'Market', lvl: 4, foes: [S, RI, S], then: [RI, S, Z] },
    { name: 'Lecture Hall', lvl: 5, foes: ['Hierax'] },
    { name: 'Canopic Way', lvl: 5, foes: [RI, S, Z], then: [RI, Z, RI] },
    { name: 'Kaisarion', lvl: 6, foes: [RI, S, Z], then: [RI, RI, Z] },
    { name: 'Peter the Lector', lvl: 6, foes: [RI, 'Peter the Lector', RI] }
  ] },
  { name: 'Cairo', scene: 'cairo', year: '1011', about: 'Egypt under the caliphs. Party level 7–9.', sells: ['lens', 'mirror', ...COMMON], teaches: ['Square root', 'Substitution'], stages: [
    { name: 'Nile Bank', lvl: 7, foes: [D, G, D, C, C] },
    { name: 'Old Dam', lvl: 7, foes: [D, G, D], then: [G, D, C] },
    { name: 'Bazaar', lvl: 8, foes: ['The Market Inspector'] },
    { name: 'House of Knowledge', lvl: 8, foes: [G, D, C], then: [G, C, G] },
    { name: 'Locked House', lvl: 9, foes: [G, D, C], then: [G, G, C] },
    { name: 'Alhazen’s Warden', lvl: 9, foes: ['Alhazen’s Warden'] }
  ] },
  { name: 'Rome', scene: 'rome', year: '1633', about: 'The trial of Galilei. Party level 10–12.', sells: ['compass', 'thermoscope', ...COMMON], teaches: ['Average'], stages: [
    { name: 'City Gate', lvl: 10, foes: [N, SG, N, Q, Q] },
    { name: 'Printing House', lvl: 10, foes: [N, SG, N], then: [SG, N, Q] },
    { name: 'Archive', lvl: 11, foes: ['Melchior Inchofer'] },
    { name: 'Castle Bridge', lvl: 11, foes: [SG, N, Q], then: [SG, Q, SG] },
    { name: 'Tribunal', lvl: 12, foes: [SG, N, Q], then: [SG, SG, Q] },
    { name: 'Pope Urban VIII', lvl: 12, foes: ['Pope Urban VIII'] }
  ] },
  { name: 'Paris', scene: 'paris', year: '1794', about: 'The Reign of Terror. Party level 13–15.', sells: ['flask', 'balance', ...COMMON], teaches: ['Derivative', 'Angular momentum'], stages: [
    { name: 'Barricade', lvl: 13, foes: [SC, NG, SC, PA, PA] },
    { name: 'Laboratory', lvl: 13, foes: [SC, NG, SC], then: [NG, SC, PA] },
    { name: 'Hiding Place', lvl: 14, foes: ['The Innkeeper'] },
    { name: 'Prison', lvl: 14, foes: [NG, SC, PA], then: [NG, PA, NG] },
    { name: 'Place de la Révolution', lvl: 15, foes: [NG, SC, PA], then: [NG, NG, PA] },
    { name: 'Judge Coffinhal', lvl: 15, foes: ['Judge Coffinhal'] }
  ] },
  { name: 'Göttingen', scene: 'gottingen', year: '1933', about: 'The scientists are driven out. Party level 16–18.', sells: ['geiger', 'hotel', ...COMMON], teaches: ['Integral', 'Induction'], stages: [
    { name: 'Railway Station', lvl: 16, foes: [ST, BS, ST, PR, PR] },
    { name: 'Town Hall Square', lvl: 16, foes: [ST, BS, ST], then: [BS, ST, PR] },
    { name: 'Library', lvl: 17, foes: ['Oswald Teichmüller'] },
    { name: 'Lecture Room', lvl: 17, foes: [BS, ST, PR], then: [BS, PR, BS] },
    { name: 'Mathematical Institute', lvl: 18, foes: [BS, ST, PR], then: [BS, BS, PR] },
    { name: 'Minister Rust', lvl: 18, foes: ['Minister Rust'] }
  ] },
  { name: 'Moscow', scene: 'moscow', year: '1938', about: 'Stalin’s purges. Party level 19–22.', sells: ['rocket', 'dewar', ...COMMON], teaches: ['Recoil'], stages: [
    { name: 'Low-Temperature Lab', lvl: 19, foes: [SA, PG, SA, IN, IN] },
    { name: 'Night Street', lvl: 20, foes: [SA, PG, SA], then: [PG, SA, IN] },
    { name: 'Night Train', lvl: 20, foes: ['Trofim Lysenko'] },
    { name: 'Lubyanka Gate', lvl: 21, foes: [PG, SA, IN], then: [PG, IN, PG] },
    { name: 'Interrogation Room', lvl: 22, foes: [PG, SA, IN], then: [PG, PG, IN] },
    { name: 'Commissar Yezhov', lvl: 22, foes: ['Commissar Yezhov'] }
  ] },
  { name: 'Buenos Aires', scene: 'buenos-aires', year: '1966', about: 'The Night of the Long Batons. Party level 23–26.', sells: ['slide', 'tape', ...COMMON], teaches: ['Chain rule'], stages: [
    { name: 'Obelisk', lvl: 23, foes: [GT, BO, GT, MC, MC] },
    { name: 'Plaza de Mayo', lvl: 23, foes: [GT, BO, GT], then: [BO, GT, MC] },
    { name: 'Café', lvl: 24, foes: ['Commissioner Margaride'] },
    { name: 'Computing Institute', behind: 'institute', lvl: 25, foes: [BO, GT, MC], then: [BO, MC, BO] },
    { name: 'Manzana de las Luces', lvl: 25, foes: [BO, GT, MC], then: [BO, BO, MC] },
    { name: 'General Onganía', lvl: 26, foes: ['General Onganía'] }
  ] },
  { name: 'Silicon Valley', scene: 'silicon-valley', year: 'near future', about: 'Everyone’s work taken, and everyone replaced. Party level 27–30.', sells: ['qubit', 'offswitch', ...COMMON], teaches: ['Resonance'], stages: [
    { name: 'Server Farm', behind: 'servers', lvl: 27, foes: [DR, RO, DR, CB, CB] },
    { name: 'Drone Port', lvl: 27, foes: [DR, RO, DR], then: [RO, DR, CB] },
    { name: 'Data Mine', behind: 'servers', lvl: 28, foes: ['The Crawler'] },
    { name: 'Robot Factory', behind: 'servers', lvl: 29, foes: [RO, DR, CB], then: [RO, CB, RO] },
    { name: 'Headquarters', lvl: 29, foes: [RO, DR, CB], then: [RO, RO, CB] },
    { name: 'The Duo', behind: 'hall', lvl: 30, foes: ['The Founder', 'The Investor'] }
  ] }
];
WORLDS.forEach(w => { w.first = BATTLES.length; w.stages.forEach(t => BATTLES.push(Object.assign([t.lvl, ...t.foes, ...t.then || []], { wave: t.foes.length }))); });
const RUSH = { lvl: 30, items: { Glucose: 3, Battery: 3, Catalyst: 1 }, rest: .5, solo: .5, prize: 'jar', first: BATTLES.length };
[...WORLDS.map(w => ({ ...w.stages.at(-1), scene: w.scene })), { name: 'Black Hole', foes: ['Black Hole'] }].forEach(t => BATTLES.push(Object.assign([RUSH.lvl, ...t.foes], { rush: true, name: t.name, scene: t.scene, behind: t.behind })));
RUSH.size = BATTLES.length - RUSH.first;
const DEN = { index: BATTLES.length, name: 'Dementia Don’s Den', boss: 'Dementia Don', base: 40, pay: .135, rise: .5, skill: 2, growth: 1.35, hits: 4, sizes: 5, lines: {
  hurt: ['OUCH!', 'Sorry losers and haters, but my IQ is one of the highest!', 'I’m much more humble than you would understand!', 'I apologize when I’m wrong!', 'Nothing bad can happen, it can only good happen!', 'I know words. I have the best words.', 'They are dangerous!'],
  attack: ['YUGE!', 'LONG LIVE THE KING!', 'Oh look, you’re all dressed up!', 'Should I run again? You tell me.', 'A true bunch of losers!'],
  drone: ['Nobody knows more about drones than anybody.'], flee: ['THANK YOU FOR YOUR ATTENTION TO THIS MATTER!']
} };
BATTLES.push(Object.assign([1, DEN.boss], { den: true, name: DEN.name, scene: 'den' }));
const inDen = b => !!b && !!BATTLES[b.index]?.den, denOpen = g => worldOpen(g, 1), partyLevel = g => Math.max(...team(g).map(c => c.lvl));
const usualHit = don => { const a = START.attr + DEN.skill * (don.lvl - 1); return a * a / (a + defence(don.a, 'physical')) * SCALE; };
const lootFor = (don, d = usualHit(don)) => roundUp((DEN.base + don.lvl) * DEN.pay * (1 + DEN.rise * (don.step || 0)) * d / usualHit(don));
const worldOf = i => WORLDS.findIndex(w => i >= w.first && i < w.first + w.stages.length);
const nameOf = i => BATTLES[i].name || WORLDS[worldOf(i)]?.stages[i - WORLDS[worldOf(i)].first].name || (isBoss(i) ? BATTLES[i][1] : `Battle ${i + 1}`);
const worldOpen = (g, w) => !!WORLDS[w] && (!w || g.worlds[w - 1] >= WORLDS[w - 1].stages.length);
const stageNow = (g, w = 0) => WORLDS[w].first + Math.min(g.worlds[w], WORLDS[w].stages.length - 1);

const isBoss = i => !!BATTLES[i]?.slice(1).some(t => ENEMIES[t].boss && !ENEMIES[t].mini);
const isMini = i => !!BATTLES[i]?.slice(1).some(t => ENEMIES[t].mini);
const maxHp = l => START.hp + PER_LEVEL.hp * (l - 1);
const maxMp = l => START.mp + PER_LEVEL.mp * (l - 1);
const fullHp = c => roundUp(maxHp(c.lvl) * (1 + gearSum(c, 'hp')));
const fullMp = c => maxMp(c.lvl) + gearSum(c, 'mp');
const MAX_LEVEL = 30;
const xpNeed = l => 50 * l;
const harmonic = (a, b) => 2 * a * b / (a + b);
const defence = (a, kind) => kind === 'physical' ? harmonic(a.MASS, a.DIST) : harmonic(a.DIST, a.TIME);
const oneDefence = (u, kind) => defence(u.a, kind) * (traitOf(u)[kind] || 1);
const best = (u, kind, f) => gearSum(u, 'even') ? Math.max(f('physical'), f('magic')) : f(kind);
const ownDefence = (u, kind) => best(u, kind, k => oneDefence(u, k));
const roundUp = x => Math.ceil(x - 1e-9);
const bonus = (b, u, stat) => (b?.effects || []).reduce((s, e) => (UNITS[e.name] || BOSS_MOVES[e.name])?.stat === stat && e.who.includes(u.id) ? Math.max(s, e.value) : s, 0);
const speed = (u, b) => (BASE_SPEED + u.a.CRNT) * (1 + (u.best === 'CRNT' ? BEST.speed : 0) + gearSum(u, 'speed')) * (1 + bonus(b, u, 'speed')) / (1 + bonus(b, u, 'slow')) * (b && phaseOf(u)?.speed || 1) * (ENEMIES[u.type]?.pace || 1) * (1 + (b && ENEMIES[u.type]?.hurries || 0) * (u.step || 0));
const waitFor = (u, charge, b) => charge / speed(u, b);

const has = (b, u, name) => !!b?.effects?.some(e => e.name === name && e.who.includes(u.id));
const move = name => ATTACKS[name] || ABILITIES[name] || BOSS_MOVES[name];
const movable = u => !['fixed', 'span', 'endless'].some(k => ENEMIES[u.type]?.[k]);
const AWAY = 1;
function shift(b, u) {
  const there = alive(b, 'enemy').find(x => x !== u && sameLane(x, u) && x.row !== u.row);
  [u, there].forEach(x => {
    if (!x) return;
    const was = x.row; x.row = otherRow(was);
    if (!ENEMIES[x.type]?.boss) return;
    if (x.home) { delete x.home; delete x.held; } else { x.home = was; x.held = AWAY; }
  });
}
const goHome = (b, u) => { if (u.home) shift(b, u); };
const homeward = (b, u) => { if (u.home && u.held-- <= 0) goHome(b, u); };
const enemyLane = (i, n) => Math.floor((LANES - n) / 2) + i;
const FIVE = { 3: [0, 1, 3], 2: [1, 2] };
const FOLLOW = [0, 3, 2, 1];
function placesOf(types) {
  const rows = types.map(t => ENEMIES[t].row), n = types.length, led = types.map(t => ENEMIES[t].follows).find(Boolean);
  if (led) return types.map((t, i) => ({ row: rows[i], lane: t === led ? FOLLOW[types.slice(0, i).filter(x => x === led).length] : enemyLane(i, n) }));
  return rows.map((row, i) => ({ row, lane: n > LANES ? FIVE[rows.filter(x => x === row).length][rows.slice(0, i).filter(x => x === row).length] : enemyLane(i, n) }));
}
const spanOf = u => ENEMIES[u.type]?.span || 1;
const sameLane = (u, to) => u.lane !== undefined && to.lane !== undefined && u.lane < to.lane + spanOf(to) && to.lane < u.lane + spanOf(u);
const laneShare = u => Math.max(traitOf(u).lane ?? LANE.bonus, ...worn(u).map(id => GEAR[id]?.lane || 0));
const laneBonus = (u, to, b) => sameLane(u, to) && !hidden(b, u) ? 1 + laneShare(u) : 1;
const prints = (b, u) => u?.print ? b.units.filter(x => x.print === u.print && x.hp > 0) : [];
const hidden = (b, u) => !!b && !!u?.print && prints(b, u).some(x => x.copy);
function trade(u, to) { [u.lane, to.lane] = [to.lane, u.lane]; [u.row, to.row] = [to.row, u.row]; }
const rowName = row => row === 'back' ? 'rear' : row;
const otherRow = row => row === 'front' ? 'back' : 'front';
const attackOf = (u, name) => { const t = move(name); return t.byRow ? { ...ATTACKS[t.byRow[u.row]], ...t } : t; };

const isMagic = name => !(move(name).byRow || move(name).kind === 'physical');
const stepOf = (u, t) => (u.streak || 0) % t.climb.length;
const mpOf = (u, name, step) => {
  const t = move(name), { magicMp = 0, minMp = 0 } = traitOf(u); if (!t.mp) return 0;
  const own = t.climb ? t.climb[step ?? stepOf(u, t)] : t.mp, mp = isMagic(name) ? Math.max(minMp, own + magicMp) : own, caps = name === 'Cast' ? worn(u).map(id => GEAR[id]?.cast).filter(Boolean) : [];
  const less = !ABILITIES[name] ? 1 : t.power && gearSum(u, 'thrift') || t.turns && gearSum(u, 'lasts') && .5 || 1;
  return Math.min(roundUp(mp * less), ...caps);
};
const OPEN = 'Open Source', openOf = (b, u) => gearSum(u, 'source') ? b.open || null : null;
const canOpen = (u, b) => { const n = openOf(b, u), t = ABILITIES[n]; return !!n && !lockOn(b, u, n) && u.mp >= gearSum(u, 'source') && (!t.costHp || u.hp > hpCost(u, n)) && (!t.gain || t.target !== 'self' || u.mp < u.maxMp); };
const hpCost = (u, name) => roundUp(u.maxHp * (move(name).costHp || 0));
const sortOf = name => name === 'Collaborate' || name === 'Execute' ? 'Collaborate' : ATTACKS[name] || ABILITIES[name] ? isMagic(name) ? 'magic' : 'physical' : null;
const banOn = (b, sort) => b?.effects?.find(e => e.bans && e.bans === sort);
const lockOn = (b, u, name) => b?.effects?.filter(e => e.bare === u.id && u.skills?.indexOf(name) >= slotsOf(u) || e.locked?.[u.id]?.includes(name) || u.side === 'party' && e.boycott && forOthers(name) || u.side === 'party' && e.bans && e.bans === sortOf(name)).sort((p, q) => q.left - p.left)[0];
const boycott = b => b?.effects?.find(e => e.boycott);
const forOthers = name => { const t = ABILITIES[name]; return !!t && !!(t.cover || t.other || t.target === 'party'); };
const openSkills = (b, u) => (u.skills || []).filter(n => n && !lockOn(b, u, n));
const canAfford = (u, name, b) => { const t = move(name); return !lockOn(b, u, name) && (u.side !== 'party' || u.mp >= mpOf(u, name) && (!t.costHp || u.hp > hpCost(u, name)) && (!t.gain || t.target !== 'self' || u.mp < u.maxMp)); };

const warmth = u => u.hp * 2 < u.maxHp ? 1 + gearSum(u, 'low') : 1;
const roll = rnd => 1 + LUCK.spread * (2 * rnd() - 1);
const luckOf = (u, rnd) => { const twice = gearSum(u, 'twice'), x = roll(rnd); return twice && rnd() < twice ? 2 * x : x; };
const doubled = luck => luck > 1.5, dealt = (d, luck) => '-' + d + (doubled(luck) ? '!' : '');
const lowered = (b, u) => Math.min(has(b, u, 'Square root') ? ABILITIES['Square root'].defence : 1, 1 / (1 + bonus(b, u, 'less defence')));
const defenceNow = (u, kind, b) => best(u, kind, k => oneDefence(u, k) * (1 + bonus(b, u, k + ' defence'))) * lowered(b, u);
function hit(atk, to, kind, factor, b, luck = 1, pierce = 0, lowest = 0) {
  const def = (lowest ? Math.min(defenceNow(to, 'physical', b), defenceNow(to, 'magic', b)) : defenceNow(to, kind, b)) * (1 - pierce);
  const d = Math.max(1, roundUp(atk * atk / (atk + def) * SCALE * factor * luck * (to.guard ? GUARD : 1) * (kind === 'magic' ? traitOf(to).magicTaken ?? 1 : 1)));
  return has(b, to, 'Limit') ? Math.min(d, roundUp(to.maxHp * ABILITIES.Limit.cap)) : d;
}
const powerOf = (u, name) => { const t = move(name); if (t.hot) return t.power + (t.hot - t.power) * Math.max(0, 1 - u.hp / u.maxHp / t.hotFrom); if (t.pages) return t.power * (1 + pagesOf(u, t)); if (t.grows) return t.power + t.grows * Math.max(0, (u.step || 1) - 1); return t.climb ? t.power * 2 ** stepOf(u, t) : t.power; };
const pagesOf = (u, t) => t.pages * Math.min(t.most, u.pages || 0);
const coverOf = (b, to) => b.units.find(x => x.cover && x.hp > 0 && (x.side === to.side || to.side === 'ward'));
const guardOf = (b, to) => phaseOf(to)?.guards && b.units.find(x => x.type === ENEMIES[to.type].follows && x.hp > 0);
const takerOf = (b, to) => coverOf(b, to) || guardOf(b, to) || to;
const learned = (from, to, attr) => from.side === 'party' && to.trained === attr ? ENEMIES[to.type].trains : 1;
const nextStep = u => { const l = GEAR[worn(u).find(id => GEAR[id]?.learns)]?.learns; return l ? l[(u.learned || 0) % l.length] : 0; };
const skilled = (u, name) => { const t = ABILITIES[name]; return !t ? 1 : (1 + (t.byRow ? gearSum(u, 'phys') : 0)) * (1 + (u.prev && u.prev !== name ? gearSum(u, 'varied') : 0)) * (1 + nextStep(u)); };
const forceOf = u => (ENEMIES[u.type]?.force || 1) * (u.hard || 1);
function damage(from, to, name, b, taker = to, luck = 1, part = 1) { const x = blowOf(from, to, name, b, taker); return dealFor(part === 1 ? x : { ...x, factor: x.factor * part }, taker, b, luck); }
const dealFor = (x, to, b, luck) => hit(x.atk, to, x.kind, x.factor, b, luck, x.pierce, x.lowest);
const lightOn = (b, from, to) => from.side !== 'party' || !b ? 1 : 1 + Math.max(0, ...b.units.filter(x => x !== from && x.hp > 0 && !x.away && x.lights?.includes(to.id)).map(x => traitOf(x).light || 0));
function blowOf(from, to, name, b, taker = to) {
  const t = attackOf(from, name), row = t.before && to.row === t.from && movable(to) && taker === to ? otherRow(to.row) : to.row;
  return { atk: from.a[t.attr], kind: t.kind, pierce: gearSum(from, 'pierce'), lowest: gearSum(from, 'lowest'), factor: powerOf(from, name) * resonance(from, name, taker) * (phaseOf(from)?.power || 1) * forceOf(from) * t.dealt[from.row] * Math.max(t.taken[row], t.kind === 'physical' && from.row === 'front' ? traitOf(from).reach || 0 : 0) * lightOn(b, from, taker) * laneBonus(from, to, b) * skilled(from, name) * primed(from) * (row === 'back' && from.row === 'back' && t.kind === 'physical' && t.attr === 'DIST' ? 1 + gearSum(from, 'far') : 1) * warmth(from) * (1 + bonus(b, from, t.kind + ' damage')) * learned(from, taker, t.attr) };
}
const resonance = (u, name, to) => { const { echo } = move(name); return echo ? 1 + echo * Math.min(PARTY_SIZE - 1, u.near?.[to.id]?.length || 0) : 1; };
function chainOf(b, to, name) {
  const l = [to], left = alive(b, to.side).filter(x => x !== to), far = (x, y) => Math.abs(x.lane - y.lane) * 2 + (x.row !== y.row);
  while (left.length && l.length <= ABILITIES[name].chain.length) l.push(...left.splice(left.indexOf(left.reduce((m, x) => far(l.at(-1), x) < far(l.at(-1), m) ? x : m)), 1));
  return l;
}
const sweepOf = (b, to) => alive(b, to.side).filter(x => x !== to && x.row === to.row).sort((p, q) => Math.abs(q.lane - to.lane) - Math.abs(p.lane - to.lane) || p.lane - q.lane).concat(to);
const spun = (name, i) => { const { power, spin } = move(name); return spin ? 1 + i * spin / power : 1; };
function tollOf(b, u, rnd) {
  const dose = u.side === 'enemy' && b.effects.find(e => UNITS[e.name]?.dose), area = b.effects.find(e => e.blow && e.who.includes(u.id)), out = [];
  if (dose) out.push({ e: dose, d: doseDamage(dose, roll(rnd)), luck: 1 });
  if (area) { const x = roll(rnd), luck = area.twice && rnd() < area.twice ? 2 * x : x; out.push({ e: area, d: dealFor(area.blow, u, b, luck), luck }); }
  return out;
}
function payToll(g, u, rnd) {
  const b = g.battle, shows = [];
  for (const { e, d, luck } of tollOf(b, u, rnd)) {
    if (e.blow) b.effects = b.effects.map(x => x === e ? { ...e, left: e.left - 1 } : x).filter(x => x.left > 0);
    say(b, `${u.name} takes ${d} from ${e.name}.` + hurt(g, u, d));
    shows.push({ id: u.id, text: dealt(d, luck), tone: 'hurt' });
    if (ENEMIES[u.type]?.endless) { u.due -= d; earn(b, u, d, u.id, shows); }
    if (!u.hp) break;
  }
  return shows;
}
function lay(b, name, to, blow, twice = 0) {
  b.effects = [...b.effects.map(e => e.name === name && e.who.includes(to.id) ? { ...e, who: e.who.filter(id => id !== to.id) } : e).filter(e => e.who.length || UNITS[e.name]), { name, who: [to.id], own: true, left: ABILITIES[name].over, blow, twice }];
}
const range = (from, to, name, b, aim = to) => { const { target, spin } = move(name), taker = !b || target === 'enemies' || spin ? to : takerOf(b, to), part = b && spin ? spun(name, sweepOf(b, aim).indexOf(to)) : 1; return [1 - LUCK.spread, 1 + LUCK.spread].map(luck => damage(from, to, name, b, taker, luck, part)); };
const doseDamage = (e, luck = 1) => roundUp(e.value * luck);

const PARTY_SIZE = 4;
const newChar = ({ name, best, row }) => ({
  name, best, lvl: 1, xp: 0, pts: 0, spent: {}, hp: START.hp, mp: START.mp, row, skills: [], gear: [],
  a: Object.fromEntries(ATTRS.map(k => [k, START.attr]))
});
const team = g => g.chars.filter(c => !c.out);
function bringIn(c, leaves) { c.lane = leaves.lane; delete c.out; delete leaves.lane; leaves.out = true; }
const meterOf = u => traitOf(u).meter || 1;
function fill(g, n) {
  if (g.active) return;
  g.meter = Math.min(METER.full, g.meter + n);
  g.active = g.meter >= METER.full;
}
const meterCost = exp => METER.cost * exp.filter(Boolean).length;
const mayBuild = g => g.active && !banOn(g.battle, 'Collaborate');
const covers = (g, exp) => meterCost(exp) <= g.meter;
const lateChar = (p, like) => { const c = unspent({ ...newChar(p), out: true, lvl: like.lvl, xp: like.xp }, like.lvl); c.hp = maxHp(c.lvl); return c; };
const joinsNow = (g, p) => p.joins === undefined || !g.rush && (!p.secret && !p.added && (g.test || !g.earned) || !g.test && g.worlds[p.joins] >= WORLDS[p.joins].stages.length);
const toMeet = g => g.test || g.rush ? [] : PARTY.filter(p => p.joins !== undefined && !p.secret && !g.chars.some(c => c.name === p.name)).sort((p, q) => p.joins - q.joins);
const recruit = g => PARTY.filter(p => p.joins !== undefined && joinsNow(g, p) && !g.chars.some(c => c.name === p.name)).map(p => { g.chars.push(lateChar(p, g.chars[0])); return p.name; });
function newGame(who = PARTY.filter(p => p.joins === undefined)) {
  return {
    v: 1, earned: true, base: BASE_SPEED, scale: SCALE, pauliRear: true, roles: true, approves: true, screen: 'camp', cleared: 0, worlds: WORLDS.map(() => 0), meter: 0, active: false, known: {}, units: {}, minis: WORLDS.map(() => false), tokens: START.tokens, sold: WORLDS.map(() => []), news: null, battle: null, entry: null,
    items: { ...START.items }, gear: Object.fromEntries(Object.keys(GEAR).map(id => [id, GEAR[id].start || 0])), skills: Object.fromEntries(Object.keys(ABILITIES).map(n => [n, +SKILL_START.includes(n)])), given: [...SKILL_START],
    chars: who.map((p, i) => ({ ...newChar(p), ...i < PARTY_SIZE ? { lane: i } : { out: true } }))
  };
}

const xpOf = i => BATTLES[i].slice(1).reduce((s, t) => s + 5 * BATTLES[i][0] * (ENEMIES[t].mini ? MINI_XP : ENEMIES[t].boss ? BOSS_XP : 1), 0);
const tokensOf = i => BATTLES[i].slice(1).reduce((s, t) => s + (TOKENS.base + BATTLES[i][0]) * (ENEMIES[t].boss ? TOKENS.boss : 1), 0);
const timesOf = (g, i) => isMini(i) && !g.test && !g.minis[worldOf(i)] ? TOKENS.first : 1;
const shopOpen = (g, w = 0) => g.worlds[w] >= SHOP.after;
const boughtOf = (g, of, id) => g[of][id] - (of === 'gear' ? GEAR[id].start || 0 : +g.given.includes(id));
const strengthRank = n => GEAR[n]?.stars || SHOP.skills[n] || 2;
const RAISES = ['MASS', 'DIST', 'TIME', 'hp', 'mp', 'speed'];
const groupOf = n => { const t = GEAR[n] || ABILITIES[n]; if (GEAR[n]) return (RAISES.findIndex(k => t[k]) + RAISES.length + 1) % (RAISES.length + 1); return t.heal ? 3 : t.power ? 0 : t.gain ? 2 : 1; };
const inOrder = l => [...l].sort((p, q) => groupOf(p) - groupOf(q) || strengthRank(q) - strengthRank(p));
const wares = w => [...inOrder(WORLDS[w].sells.filter(id => !COMMON.includes(id))), ...inOrder(WORLDS[w].sells.filter(id => COMMON.includes(id)))];
const lessons = w => [...inOrder(WORLDS[w].teaches), ...inOrder([...SKILL_START, ...WORLDS.slice(0, w).flatMap(x => x.teaches)])];
const isNew = (w, id) => w > 0 && !WORLDS.slice(0, w).some(x => x.sells.includes(id));
const priceOf = (g, of, id) => of === 'items' ? ITEMS[id].price : SHOP.prices[0] * SHOP.tiers[strengthRank(id)] * 2 ** boughtOf(g, of, id);
const leftOf = (g, of, id, w = 0) => of === 'gear' ? +!g.sold[w].includes(id) : Math.max(0, SHOP.prices.length - boughtOf(g, of, id));
const isFull = (g, of, id, w) => of === 'items' ? g.items[id] >= MAX_ITEMS : !leftOf(g, of, id, w);
const canBuy = (g, of, id, w = 0) => (of !== 'skills' || lessons(w).includes(id)) && !isFull(g, of, id, w) && g.tokens >= priceOf(g, of, id);
function buy(g, of, id, w = 0) {
  if (!canBuy(g, of, id, w)) return false;
  g.tokens -= priceOf(g, of, id); g[of][id]++;
  if (of === 'gear') g.sold[w].push(id);
  return true;
}
function raise(c, n) { c.a[roleOf(c)] += PER_LEVEL.own * n; c.pts += (PER_LEVEL.points - PER_LEVEL.own) * n; }
function unspent(c, lvl) { c.a = Object.fromEntries(ATTRS.map(k => [k, START.attr])); c.pts = 0; c.spent = {}; raise(c, lvl - 1); return c; }
function lockPoints(g) { g.chars.forEach(c => c.spent = {}); }
const spentOf = c => Object.fromEntries(ATTRS.map(k => [k, c.a[k] - START.attr - (k === roleOf(c) ? PER_LEVEL.own * (c.lvl - 1) : 0)]).filter(([, n]) => n > 0));
function gainXp(c, xp) {
  const { lvl } = c;
  for (c.xp += xp; c.lvl < MAX_LEVEL && c.xp >= xpNeed(c.lvl); c.lvl++) { c.xp -= xpNeed(c.lvl); raise(c, 1); }
  if (c.lvl >= MAX_LEVEL) c.xp = 0;
  return c.lvl > lvl;
}
const TEST_HP = .7, TEST_ITEMS = { Glucose: 0, Battery: 8, Catalyst: 3 };

function makeEnemy(type, lvl) {
  const t = ENEMIES[type], hp = roundUp((ENEMY_HP.base + (t.boss || t.fixed ? ENEMY_HP.more : 0) + ENEMY_HP.perLevel * (lvl - 1)) * (t.hp || 1));
  return {
    side: 'enemy', type, lvl, hp, maxHp: hp, row: t.row, guard: false,
    a: Object.fromEntries(ATTRS.map((k, i) => [k, exact(t.base[i] + t.grow[i] * (lvl - 1))]))
  };
}

function harden(u, solo) {
  const { hp, hit, alone } = ENEMIES[u.type].rush || {};
  return hp ? { ...u, hp: roundUp(u.maxHp * hp), maxHp: roundUp(u.maxHp * hp), hard: solo ? alone : hit, rush: true } : u;
}
const isSolo = g => typeof g.rush?.solo === 'number';

const WARD = { name: 'Clementina', hp: 2, loss: .2 };
const wardOf = b => b.units.find(u => u.side === 'ward' && u.hp > 0);
function makeWard(lvl) {
  const hp = roundUp(maxHp(lvl) * WARD.hp), a = exact(START.attr + PER_LEVEL.points / ATTRS.length * (lvl - 1));
  return { id: 'w0', side: 'ward', name: WARD.name, lvl, hp, maxHp: hp, mp: 0, maxMp: 0, row: 'front', lane: -1, wait: 0, guard: false, gear: [], skills: [], a: Object.fromEntries(ATTRS.map(k => [k, a])) };
}
const alive = (b, side) => b.units.filter(u => u.hp > 0 && !u.away && (side ? u.side === side : u.side !== 'ward'));
const unit = (b, id) => b.units.find(u => u.id === id);

const fighter = (c, id) => ({ id, side: 'party', name: c.name, best: c.best, lvl: c.lvl, hp: Math.min(c.hp, fullHp(c)), maxHp: fullHp(c), mp: Math.min(c.mp, fullMp(c)), maxMp: fullMp(c), row: c.row, lane: c.lane, a: fullAttrs(c), gear: [...c.gear || []], guard: false, skills: [...c.skills || []] });
const placed = b => b.units.filter(u => u.side === 'party' && !u.benched && !(u.dismissed && b.units.some(x => x.for === u.id && !x.benched)));
const standIns = g => g.battle?.vacant ? g.chars.filter(c => c.out && c.hp > 0) : [];
function sendIn(g, name) {
  const b = g.battle, c = standIns(g).find(c => c.name === name), gone = unit(b, b.vacant?.id);
  b.vacant = null;
  if (!c) return;
  const u = { ...fighter(c, 'p' + b.units.filter(x => x.side === 'party').length), lane: gone.lane, for: gone.id };
  b.effects.forEach(e => { if (UNITS[e.name] && !UNITS[e.name].self && e.who.includes(gone.id)) e.who = [...e.who, u.id]; });
  u.wait = waitFor(u, CHARGE.normal, b); b.units.push(u);
  say(b, `${u.name} takes the place of ${gone.name}.`);
}
function comeBack(b) {
  const u = b.units.find(x => x.dismissed); if (!u) return '';
  const x = b.units.find(x => x.for === u.id && !x.benched);
  if (x) { u.lane = x.lane; x.benched = x.away = true; x.guard = x.cover = false; }
  b.vacant = null; b.effects = b.effects.filter(e => !e.expelled);
  u.dismissed = u.away = false; u.wait = waitFor(u, CHARGE.normal, b);
  return ` ${u.name} is back.`;
}

function startBattle(g, index) {
  if (!g.test && !g.rush) lockPoints(g);
  team(g).forEach((c, i) => c.lane ??= i);
  g.entry = JSON.stringify({ chars: g.chars, items: g.items, meter: g.meter, active: g.active });
  const [usual, ...types] = BATTLES[index], count = {}, lvl = BATTLES[index].den ? partyLevel(g) : usual;
  const units = team(g).map((c, i) => fighter(c, 'p' + i));
  g.meter = Math.max(g.meter, ...team(g).map(c => gearSum(c, 'charge')));
  const wave = BATTLES[index].wave || types.length, places = [...placesOf(types.slice(0, wave)), ...placesOf(types.slice(wave))];
  const foes = types.map((t, i) => {
    count[t] = (count[t] || 0) + 1;
    const many = types.filter(x => x === t).length > 1;
    return { ...BATTLES[index].rush ? harden(makeEnemy(t, lvl), isSolo(g)) : makeEnemy(t, lvl), id: 'e' + i, ...places[i], name: t + (many ? ' ' + 'ABCD'[count[t] - 1] : '') };
  });
  units.push(...foes.slice(0, wave));
  units.forEach(u => u.wait = waitFor(u, CHARGE.normal));
  g.battle = { index, units, later: foes.slice(wave), now: null, log: [], effects: [], collab: null };
  if (BATTLES[index].den) Object.assign(g.battle, { loot: 0, blows: 0 });
  g.news = null; g.screen = 'battle';
  nextTurn(g.battle);
}

function regain(b) {
  const u = unit(b, b.now), e = b.effects.find(e => UNITS[e.name]?.regen && e.who.includes(u.id));
  return e && u.hp < u.maxHp ? [heal(u, roundUp(u.maxHp * e.value))] : [];
}

const soonest = l => l.reduce((m, u) => u.wait < m.wait - 1e-9 ? u : m);
const hitMp = b => b.units.some(x => ENEMIES[x.type]?.boss) ? REGAIN.hit : 0;
function nextTurn(b) {
  const l = alive(b).filter(u => !u.copy), u = soonest(l), t = u.wait;
  l.forEach(x => x.wait = Math.max(0, x.wait - t));
  u.guard = u.pushed = u.cover = false; delete u.lights;
  prints(b, u).forEach(x => x.pushed = false);
  b.now = u.id;
  if (u.side === 'party') u.mp = Math.max(u.mp, Math.min(REGAIN.upTo, u.maxMp, u.mp + REGAIN.turn));
}

function withSpeed(b, change) {
  const old = b.units.map(u => speed(u, b));
  change();
  b.units.forEach((u, i) => u.wait *= old[i] / speed(u, b));
}
const tick = (b, fresh) => withSpeed(b, () => {
  b.effects = b.effects.map(e => e === fresh || e.own ? e : { ...e, left: e.left - 1 }).map(e => e.left > 0 ? e : lateFor(b, e)).filter(Boolean);
});
const extraTurns = (e, u) => e.late || !(UNITS[e.name] ? !UNITS[e.name].foes && !UNITS[e.name].dose : e.name === 'Limit') ? 0 : roundUp((UNITS[e.name] ? COLLAB.turns : ABILITIES[e.name].turns) * gearSum(u, 'longer'));
function lateFor(b, e) {
  const l = e.who.map(id => unit(b, id)).filter(u => u && !u.type && u.hp !== 0 && extraTurns(e, u));
  return l.length ? { ...e, who: l.map(u => u.id), left: extraTurns(e, l[0]), late: true } : null;
}

function forecast(b, charge = CHARGE.normal, n = 10) {
  const c = { effects: b.effects, units: alive(b).filter(u => !u.copy).map(u => ({ id: u.id, bare: u.bare, type: u.type, phase: u.phase, step: u.step, best: u.best, gear: u.gear, a: u.a, wait: u.wait })) }, out = [b.now];
  const spend = (u, q) => { tick(c); u.step = (u.step || 0) + 1; u.wait = waitFor(u, q, c); };
  spend(unit(c, b.now), charge);
  while (out.length < n) {
    const u = soonest(c.units), t = u.wait;
    out.push(u.id);
    c.units.forEach(x => x.wait -= t);
    spend(u, CHARGE.normal);
  }
  return out;
}

const sameExp = (a, b) => a.every((x, i) => x === b[i]);
const unitOf = exp => Object.keys(UNITS).find(k => sameExp(UNITS[k].exp, exp));
const unitsWith = (exp, plan) => Object.keys(UNITS).map(name => ({ name, exp: UNITS[name].exp, usable: true }))
  .filter(u => u.name === plan || exp.every((x, i) => !x || x * u.exp[i] >= x * x))
  .map(u => ({ ...u, need: u.exp.map((x, i) => exp[i] === x ? 0 : x) }))
  .sort((p, q) => (q.name === plan) - (p.name === plan) || q.usable - p.usable || p.need.filter(Boolean).length - q.need.filter(Boolean).length);
function nextFor(b, name, last = -1) {
  const have = b.collab?.exp || NO_EXP, want = UNITS[name].exp, left = [0, 1, 2, 3].filter(i => want[i] !== have[i]), i = left.find(i => i > last) ?? left[0];
  return i === undefined ? null : { i, exp: want[i] };
}
const NO_EXP = [0, 0, 0, 0];
const mayExecute = (b, u) => !!b.collab && b.collab.by[0] !== u.id;

const usualAt = lvl => START.attr + PER_LEVEL.points / ATTRS.length * (lvl - 1);
function outcome(b, name, ids, from = b.collab?.from) {
  const t = UNITS[name], us = b.units.filter(u => ids.includes(u.id) && u.hp > 0 && !u.away);
  const mean = f => us.reduce((s, u) => s + f(u), 0) / us.length, attr = k => mean(u => u.a[k]);
  const who = t.self ? us.map(u => u.id) : t.foes || t.dose ? alive(b, 'enemy').map(u => u.id) : b.units.filter(u => u.side === 'party').map(u => u.id);
  const used = ATTRS.filter((_, i) => t.exp[i]);
  const chosen = () => used.reduce((p, k) => p * (unit(b, from?.[ATTRS.indexOf(k)])?.a[k] || 0), 1) ** (1 / used.length);
  if (t.power) return { who, value: chosen() };
  if (t.dose) return { who, value: exact(chosen() * t.dose) };
  const avg = used.reduce((s, k) => s + attr(k), 0) / used.length;
  return { who, value: t.max * avg / (avg + usualAt(mean(u => u.lvl))) };
}
const lower = value => Math.round(100 * (1 - 1 / (1 + value))) + '%', share = value => (value < .1 ? exact(Math.round(value * 1000) / 10) : roundUp(value * 100)) + '%';
const unitMp = (name, value) => UNITS[name].mp * value / UNITS[name].max;
function describe(name, value, guess) {
  const t = UNITS[name], v = value ?? t.max, near = value === undefined ? 'up to ' : guess ? 'about ' : '';
  if (t.power) return `${t.power > 5 ? 'Very strong ' + t.kind : t.power > 2 ? 'Strong ' + t.kind : t.kind[0].toUpperCase() + t.kind.slice(1)} hit on ${t.all ? 'every enemy' : t.most ? 'the enemy with the most HP' : 'a random enemy'}`;
  if (t.dose) return `Every enemy takes ${value === undefined ? `${t.dose} × √(DIST × TIME)` : `about ${roundUp(value)}`} damage on its own turn`;
  if (t.mp) { const mp = `${near}${share(unitMp(name, v))} of max MP`; return t.heal ? `Everyone standing regains ${near}${share(v)} of max HP and ${mp}` : `Everyone standing gains ${mp}`; }
  if (t.heal) return `Everyone standing regains ${near}${share(v)} of max HP`;
  if (t.regen) return `Everyone standing regains ${near}${share(v)} of max HP on each own turn`;
  if (t.stat === 'less defence') return `Every enemy gets ${near}${lower(v)} less defence`;
  if (t.stat === 'slow') return `Every enemy gets ${near}${lower(v)} slower`;
  if (t.stat === 'reflect') return `${near ? near[0].toUpperCase() + near.slice(1) : ''}${share(v)} of the damage to the party goes back to the attacker instead`;
  return `${t.self ? 'Those who took part' : 'The party'} get${t.self ? '' : 's'} ${value === undefined ? `up to ${roundUp(v * 100)}% more` : `${near}+${roundUp(v * 100)}%`} ${t.stat}`;
}

const canUse = (item, u) => !u.away && (u.side !== 'ward' || item === 'Glucose') && (item === 'Catalyst' ? u.hp <= 0 : u.hp > 0 && (item === 'Glucose' ? u.hp < u.maxHp : u.mp < u.maxMp));
function applyItem(item, u, part = 1) {
  const before = item === 'Battery' ? u.mp : u.hp;
  if (item === 'Glucose') u.hp = Math.min(u.maxHp, u.hp + roundUp(part * u.maxHp * .3));
  if (item === 'Battery') u.mp = Math.min(u.maxMp, u.mp + roundUp(part * u.maxMp * .3));
  if (item === 'Catalyst') u.hp = roundUp(u.maxHp * .25);
  return (item === 'Battery' ? u.mp : u.hp) - before;
}

const healShare = (name, TIME, lvl) => ABILITIES[name].heal * TIME / (TIME + usualAt(lvl));
const canAim = (name, u, by, b) => u.side === 'party' && u !== by && boycott(b) ? false : ITEMS[name] ? u.side !== 'enemy' && canUse(name, u)
  : u.hp > 0 && !u.away && (!move(name).from || u.row === move(name).from) && (u.side === ((move(name).target || 'enemy').startsWith('enem') ? 'enemy' : 'party') || u.side === 'ward' && move(name).target === 'ally') && (!move(name).heal || u.hp < u.maxHp) && (!move(name).other || u !== by && u.mp < u.maxMp);
function heal(u, n) {
  const before = u.hp;
  u.hp = Math.min(u.maxHp, u.hp + n);
  return { id: u.id, text: '+' + (u.hp - before), tone: 'heal' };
}

const BANNED = { physical: 'physical attacks', magic: 'magic', Collaborate: 'Collaborate' };
const under = (b, u) => b.units.find(x => x.hp > 0 && x.blade?.includes(u.lane));
function effectsOn(b, u) {
  const out = [], add = (name, text, bad = false, left) => out.push({ name, text, bad, left: left && !bad ? left + extraTurns(b.effects.find(e => e.name === name && e.who.includes(u.id)) || { late: true }, u) : left });
  if (u.hp <= 0) return out;
  if (u.away && !u.dismissed) add('Singularity', 'Swallowed. Comes back when the Black Hole has taken enough damage or changes phase', true);
  if (u.guard) add('Defend', 'Takes half damage until its next turn');
  const by = coverOf(b, u);
  if (by === u) add('Cover', 'Takes every attack aimed at a single ally until its next turn');
  else if (by) add('Cover', `${by.name} takes attacks aimed only at ${u.name}, until ${by.name}’s next turn`);
  if (u.side === 'enemy' && guardOf(b, u)) add(ENEMIES[u.type].follows, 'Takes every attack aimed only at him. Attacks on every enemy or on his whole row still reach him');
  if (warmth(u) > 1) add(GEAR.thermoscope.name, `Does ${share(warmth(u) - 1)} more damage while less than half of the HP is left`);
  if (gearSum(u, 'breath') && !u.breathed) add(GEAR.flask.name, 'The next hit that would make its wearer fall leaves 1 HP. Once in each battle');
  if (gearSum(u, 'tape') && !u.taped) add(GEAR.tape.name, 'The next ability that does damage is carried out twice. Once in each battle');
  if (u.side === 'party' && under(b, u)) add('Falling Blade', `The blade hangs over this lane and falls on ${under(b, u).name}’s next turn. Trade places, or Defend for half the damage`, true);
  if (ENEMIES[u.type]?.cycle) add('Blaze', `The next one hits at ${roundUp(powerOf({ ...u, step: (u.step || 0) + 1 }, 'Blaze') * 100)}%, and each one after that is stronger`);
  if (ENEMIES[u.type]?.endless) { add('Cannot fall', 'Attacks only make him larger. Flee before he gets too strong'); add('Growing', `Hits ${exact(Math.round((u.hard || 1) * 10) / 10)} times as hard as at first, and ${share(DEN.growth - 1)} harder after each of his turns`); }
  if (u.streak) add('Exponential', `The next one in a row hits at ${roundUp(powerOf(u, 'Exponential') * 100)}% and costs ${mpOf(u, 'Exponential')} MP`);
  if (phaseOf(u)) { add(phaseOf(u).name, `Phase ${(u.phase || 0) + 1} of ${ENEMIES[u.type].phases.length}. ${phaseOf(u).about}`); }
  if (ENEMIES[u.type]?.hurries && u.step) add('Growth', `${share(ENEMIES[u.type].hurries * u.step)} faster, and ${share(ENEMIES[u.type].hurries)} more for each turn it takes. Starts over when the phase changes`);
  if (u.trained) add('Learned', `The next attack with ${u.trained} does only ${share(ENEMIES[u.type].trains)} of its damage. One with another attribute does all of it`);
  if (phaseOf(u)?.cycle.includes('Scrape')) add('Scrape', scraped(b, u) ? `Will copy ${b.skill.name}, which the party used last` : `Has nothing to copy, and uses ${ENEMIES[u.type].plain} instead`);
  if (phaseOf(u)?.cycle.includes('Report')) add('Report', u.pages ? `${share(pagesOf(u, BOSS_MOVES.Report))} stronger. ${u.pages} page${u.pages > 1 ? 's' : ''}, one for every Strike, Throw and Cast` : 'No pages yet. Every Strike, Throw and Cast adds one');
  if (u.side === 'party' && traitOf(u).prime) add('Primes', `Turn ${turnOf(u)}. ${primed(u) > 1 ? 'It is a prime, so attacks and abilities do double damage' : `The next prime is turn ${nextPrime(turnOf(u))}`}`);
  const lamp = u.side === 'enemy' && b.units.find(x => x.hp > 0 && !x.away && x.lights?.includes(u.id));
  if (lamp) add('Illuminate', `Takes ${share(traitOf(lamp).light)} more damage from everyone but ${lamp.name}, until ${lamp.name}’s next turn`, true);
  if (nextStep(u)) add(GEAR.memory.name, `The next ability that does damage does ${share(nextStep(u))} more`);
  if (gearSum(u, 'varied') && u.prev) add(GEAR.dialogue.name, `Any ability but ${u.prev} does double damage next`);
  if (gearSum(u, 'source')) add(OPEN, openOf(b, u) ? `Will use ${openOf(b, u)}, for ${gearSum(u, 'source')} MP` : 'Nothing to copy yet');
  if (gearSum(u, 'off') && !b.switched) add(GEAR.offswitch.name, 'The next attack that would hit the whole party does nothing. Once in each battle');
  if (u.holds) add('Singularity', `Holds ${unit(b, u.holds.id).name} until it has lost ${u.hp - u.holds.until} more HP or changes phase`, true);
  if (u.pushed) add('Derivative', 'Its next turn is delayed, and cannot be delayed again until it acts', true);
  const by3 = b.units.find(x => x.hp > 0 && x.list?.includes(u.id)), by4 = b.units.find(x => x.hp > 0 && x.quota?.includes(u.id));
  if (by3) add('Night List', `Number ${by3.list.indexOf(u.id) + 1} of those ${by3.name} will come for. An Arrest hits and delays the next turn`, true);
  if (by4) add('Quota', `Written down for attacking. ${by4.name}’s next Purge hits very hard`, true);
  for (const e of b.effects) {
    const t = UNITS[e.name] || BOSS_MOVES[e.name], weak = by => by ? `, but only ${by} counts while it is stronger` : '';
    if (e.accused) { if (e.accused === u.id) add(e.name, t.together ? 'Every attack an enemy aims at one character comes here' : 'Every attack the judge aims at one character comes here', true, e.left); }
    else if (e.gas) { if (u.side === 'party' && e.gas === u.row) add(e.name, `Loses ${share(t.gases)} of max HP by ending a turn in the ${rowName(e.gas)} row`, true, e.left); }
    else if (e.expelled) continue;
    else if (e.bare) { if (e.bare === u.id) add(e.name, `The equipment does nothing${u.skills?.length > slotsOf(u) ? ', and the third ability is locked' : ''}`, true, e.left); }
    else if (e.boycott) { if (u.side === 'party') add(e.name, 'Cannot help anyone else with abilities, items or Cover. Execute any unit with Collaborate to end it', true, e.left); }
    else if (e.bans) { if (u.side === 'party') add(e.name, `Cannot use ${BANNED[e.bans]}`, true, e.left); }
    else if (t?.locks) { if (e.locked[u.id]) add(e.name, `Cannot use ${e.locked[u.id].join(' or ')}`, true, e.left); }
    else if (t?.dose) { if (u.side === 'enemy') add(e.name, `Takes about ${doseDamage(e)} damage on each of its turns`, true, e.left); }
    else if (!e.who.includes(u.id)) continue;
    else if (t) {
      const rival = b.effects.find(x => x !== e && UNITS[x.name]?.stat === t.stat && x.who.includes(u.id) && x.value > e.value);
      if (t.regen) add(e.name, `Regains ${roundUp(u.maxHp * e.value)} HP at the start of each of its turns`, false, e.left);
      else if (t.stat === 'less defence') add(e.name, `${lower(e.value)} less defence${weak(has(b, u, 'Square root') && lowered(b, u) < 1 / (1 + e.value) && 'Square root')}`, true, e.left);
      else if (t.stat === 'slow') add(e.name, `${lower(e.value)} slower`, true, e.left);
      else if (t.stat === 'reflect') add(e.name, `${share(e.value)} of the damage it would take goes back to the attacker`, false, e.left);
      else add(e.name, `+${roundUp(e.value * 100)}% ${t.stat}${weak(rival?.name)}`, false, e.left);
    } else if (e.name === 'Square root') add(e.name, `Defence is halved${weak(lowered(b, u) < ABILITIES['Square root'].defence && 'Pressure')}`, true, e.left);
    else if (e.blow) add(e.name, `Takes about ${dealFor(e.blow, u, b, 1)} damage at the start of each of its next ${e.left > 1 ? e.left + ' turns' : 'turn'}`, true);
    else if (e.name === 'Limit') add(e.name, `No hit takes more than ${roundUp(u.maxHp * ABILITIES.Limit.cap)} HP`, false, e.left);
  }
  return out;
}

function hurt(g, to, d, loss) {
  if (to.side === 'party' && !loss) fill(g, METER.take * meterOf(to));
  const saved = !loss && d >= to.hp && gearSum(to, 'breath') && !to.breathed;
  if (saved) to.breathed = true;
  if (ENEMIES[to.type]?.endless) { to.hits = (to.hits || 0) + 1; to.due = (to.due || 0) + d; return ''; }
  to.hp = saved ? 1 : Math.max(0, to.hp - d);
  const back = to.holds && to.hp <= to.holds.until ? free(g.battle, to) : '';
  if (to.hp) {
    const mp = loss ? 0 : Math.min(traitOf(to).hitMp || 0, to.maxMp - to.mp);
    const air = saved ? ` The ${GEAR.flask.name} keeps ${to.name} standing.` : '';
    if (!(mp > 0)) return air + back;
    to.mp += mp;
    return `${air} ${to.name} gains ${mp} MP.`;
  }
  if (to.copy) { g.battle.effects = g.battle.effects.map(e => ({ ...e, who: e.who.filter(id => id !== to.id) })).filter(e => e.who.length || UNITS[e.name]); return ' It was only a copy.'; }
  to.guard = to.cover = false;
  g.battle.effects = g.battle.effects.filter(e => ABILITIES[e.name] || e.accused || e.bare || BOSS_MOVES[e.name]?.locks && !BOSS_MOVES[e.name].all ? !e.who.includes(to.id) : !BOSS_MOVES[e.name]?.followers || alive(g.battle, 'enemy').some(u => e.who.includes(u.id)));
  if (to.type) g.known[to.type] = true;
  return ` ${to.name} ${ENEMIES[to.type]?.yields || (to.side === 'ward' ? 'is smashed' : 'falls')}.` + back;
}
function free(b, boss) {
  const u = unit(b, boss.holds.id);
  boss.holds = null; u.away = false; u.wait = waitFor(u, CHARGE.normal, b);
  return ` ${u.name} is free again.`;
}
function split(b, u, x, d, kind) {
  const v = u.side === 'enemy' ? Math.max(bonus(b, x, 'reflect'), kind === 'magic' ? gearSum(x, 'mirror') : 0) : 0;
  return [roundUp(d * (1 - v)), roundUp(d * v)];
}
function strikeBack(g, u, x, [d, back], shows, luck = 1) {
  shows.push({ id: x.id, text: dealt(d, luck), tone: 'hurt' });
  let line = hurt(g, x, d);
  if (back && x.hp > 0 && u.hp > 0) { shows.push({ id: u.id, text: '-' + back, tone: 'hurt' }); line += ` ${back} goes back to ${u.name}.` + hurt(g, u, back); }
  return line;
}
const say = (b, line) => b.log = [...b.log, line].slice(-3);

function execute(g, u, rnd) {
  const b = g.battle, name = unitOf(b.collab.exp), { who, value } = outcome(b, name, [...b.collab.by, u.id]), t = UNITS[name];
  g.meter = Math.max(0, g.meter - meterCost(b.collab.exp));
  g.active = g.meter >= METER.cost;
  b.collab = null;
  delete b.plan;
  g.units[name] = true;
  const broken = boycott(b) ? ' The Boycott is broken.' : '';
  if (broken) b.effects = b.effects.filter(e => !e.boycott);
  if (t.power) {
    const l = alive(b, 'enemy'), to = t.all ? l : [takerOf(b, t.most && !l.some(x => hidden(b, x)) ? l.reduce((m, x) => x.hp > m.hp ? x : m) : l[Math.floor(rnd() * l.length)])];
    const hits = to.map(x => [x, hit(value, x, t.kind, t.power * (t.kind === 'magic' ? ATTACKS.Cast.taken[x.row] : 1) * lightOn(b, u, x) * laneBonus(u, x) * warmth(u) * (1 + bonus(b, u, t.kind + ' damage')), b, roll(rnd))]);
    const falls = hits.map(([x, d]) => hurt(g, x, d)).join('');
    say(b, `${u.name} executes ${name}${t.all ? '' : ' on ' + to[0].name}: ${hits.map(h => h[1]).join(', ')} damage.${falls}${broken}`);
    return { shows: hits.map(([x, d]) => ({ id: x.id, text: '-' + d, tone: 'hurt' })) };
  }
  if (t.heal || t.mp) {
    say(b, `${u.name} executes ${name}. ${describe(name, value)}.${broken}`);
    const shows = t.heal ? alive(b, 'party').filter(x => x.hp < x.maxHp).map(x => heal(x, roundUp(x.maxHp * value))) : [];
    if (t.mp) alive(b, 'party').forEach(x => { const mp = Math.min(roundUp(x.maxMp * unitMp(name, value)), x.maxMp - x.mp); if (mp > 0) { x.mp += mp; shows.push({ id: x.id, text: `+${mp} MP`, tone: 'mp' }); } });
    return { shows };
  }
  const fresh = { name, value, who, left: COLLAB.turns };
  withSpeed(b, () => { b.effects = [...b.effects.filter(e => e.name !== name), fresh]; });
  say(b, `${u.name} executes ${name}. ${describe(name, value)} for ${COLLAB.turns} turns.${broken}`);
  return { fresh, shows: [{ id: u.id, text: name, tone: 'heal unit' }] };
}

function exchange(u, name, shows, to = u) {
  const { gain } = ABILITIES[name], hp = hpCost(u, name), mp = Math.min(gain, to.maxMp - to.mp);
  u.hp -= hp; to.mp += mp;
  shows.push({ id: u.id, text: '-' + hp, tone: 'cost' });
  if (mp) shows.push({ id: to.id, text: `+${mp} MP`, tone: 'mp' });
  return `${u.name} loses ${hp} HP${!mp ? '' : to === u ? ` and gains ${mp} MP` : `, ${to.name} gains ${mp} MP`}.`;
}
function usePhysical(g, u, name, to, rnd, again) {
  const b = g.battle, t = ABILITIES[name], shows = [];
  const done = [];
  let falls = '';
  const strike = (x, y = takerOf(b, x), part = 1) => {
    const luck = luckOf(u, rnd), d = damage(u, x, name, b, y, luck, part), shown = shows.find(s => s.id === y.id);
    if (shown) shown.text += ' ' + dealt(d, luck); else shows.push({ id: y.id, text: dealt(d, luck), tone: 'hurt' });
    done.push(`${y.name} ${d}`);
    falls += hurt(g, y, d);
  };
  if (t.spin) sweepOf(b, to).forEach((x, i) => strike(x, x, spun(name, i))); else strike(to);
  const stays = !again && t.from && to.hp && (!movable(to) || !!guardOf(b, to));
  if (!again && t.from && to.hp && !stays) shift(b, to);
  const l = t.second ? alive(b, 'enemy') : [];
  if (l.length) strike(l[Math.floor(rnd() * l.length)]);
  say(b, `${u.name} uses ${name}: ${done.join(', ')} damage.${falls}${stays ? ` ${to.name} does not move.` : ''}${t.costHp && !again ? ' ' + exchange(u, name, shows) : ''}`);
  return { shows };
}

function useAbility(g, u, name, to, rnd, price = mpOf(u, name)) {
  const b = g.battle, eye = ABILITIES[name].power && alive(b, 'party').find(x => x !== u && gearSum(x, 'image')), before = eye ? alive(b, 'enemy').map(x => [x, x.hp]) : [];
  u.mp -= price;
  const done = useTwice(g, u, name, to, rnd);
  if (u.side !== 'party') return done;
  for (const [x, hp] of before) if (x.hp > 0 && x.hp < hp) {
    const d = roundUp((hp - x.hp) * gearSum(eye, 'image')), s = done.shows.find(s => s.id === x.id && s.tone === 'hurt');
    if (s) s.text += ' -' + d; else done.shows.push({ id: x.id, text: '-' + d, tone: 'hurt' });
    say(b, `${GEAR.camera.name}: ${d} more damage to ${x.name}.${hurt(g, x, d)}`);
  }
  u.prev = name;
  if (ABILITIES[name].power) u.learned = (u.learned || 0) + 1;
  if (!ABILITIES[name].heal) b.open = name;
  return done;
}
function useTwice(g, u, name, to, rnd) {
  const b = g.battle, first = useOnce(g, u, name, to, rnd), l = alive(b, 'enemy');
  if (!ABILITIES[name].power || ABILITIES[name].over || !gearSum(u, 'tape') || u.taped || !l.length) return first;
  u.taped = true;
  const more = useOnce(g, u, name, l.includes(to) ? to : l[Math.floor(rnd() * l.length)], rnd, true);
  more.shows.forEach(x => { const s = first.shows.find(s => s.id === x.id && s.tone === x.tone); if (s) s.text += ' ' + x.text; else first.shows.push(x); });
  say(b, `The ${GEAR.tape.name} ran ${name} twice.`);
  return first;
}
function useOnce(g, u, name, to, rnd, again) {
  const b = g.battle, t = ABILITIES[name], on = `${u.name} uses ${name}`;
  if (t.byRow) return usePhysical(g, u, name, to, rnd, again);
  if (t.costHp) {
    const shows = [];
    say(b, `${on}${t.other ? ' on ' + to.name : ''}. ${exchange(u, name, shows, t.other ? to : u)}`);
    return { shows };
  }
  if (t.cover) {
    b.units.forEach(x => x.cover = x === u);
    say(b, `${u.name} covers the others until ${u.name}’s next turn.`);
    return { shows: [{ id: u.id, text: name, tone: 'heal unit' }] };
  }
  if (t.over) {
    const y = takerOf(b, to), eye = Math.max(0, ...alive(b, 'party').filter(x => x !== u).map(x => gearSum(x, 'image'))), blow = blowOf(u, to, name, b, y);
    lay(b, name, y, { ...blow, factor: blow.factor * (1 + eye) }, gearSum(u, 'twice'));
    say(b, `${on} on ${to.name}${coveredBy(to, y)}, for ${t.over} turns of its own.`);
    return { shows: [{ id: y.id, text: name, tone: 'heal unit' }] };
  }
  if (t.power) {
    const chain = t.chain && chainOf(b, takerOf(b, to), name);
    const hits = chain ? chain.map((x, i) => { const luck = luckOf(u, rnd); return [x, i ? roundUp(damage(u, x, name, b, x, luck) * t.chain[i - 1]) : damage(u, to, name, b, x, luck), luck]; }) : t.target === 'enemies' ? alive(b, 'enemy').map(x => { const luck = luckOf(u, rnd); return [x, damage(u, x, name, b, x, luck), luck]; }) : [[takerOf(b, to), ...(luck => [damage(u, to, name, b, takerOf(b, to), luck), luck])(luckOf(u, rnd))]], [struck] = hits[0];
    const falls = hits.map(([x, d]) => hurt(g, x, d)).join('');
    let late = '';
    if (t.push && struck.hp && !struck.pushed) { struck.wait += waitFor(struck, ENEMIES[struck.type].boss ? t.bossPush : t.push, b); struck.pushed = true; late = ' Its turn is delayed.'; }
    say(b, `${on}${t.target === 'enemies' ? '' : ' on ' + to.name + coveredBy(to, struck)}: ${hits.map(h => h[1]).join(', ')} damage.${falls}${late}`);
    return { shows: hits.map(([x, d, luck]) => ({ id: x.id, text: dealt(d, luck), tone: 'hurt' })) };
  }
  if (t.turns) {
    const turns = t.turns * (gearSum(u, 'lasts') || 1), fresh = { name, who: [to.id], left: turns };
    b.effects = [...b.effects.map(e => e.name === name && e.who.includes(to.id) ? { ...e, who: e.who.filter(id => id !== to.id) } : e).filter(e => e.who.length || UNITS[e.name]), fresh];
    const mine = t.target === 'ally' && to !== u ? roundUp(turns * gearSum(u, 'shared')) : 0, shows = [{ id: to.id, text: name, tone: 'heal unit' }];
    if (mine && !b.effects.some(e => e.name === name && e.who.includes(u.id) && e.left > mine)) {
      b.effects = [...b.effects.map(e => e.name === name && e.who.includes(u.id) ? { ...e, who: e.who.filter(id => id !== u.id) } : e).filter(e => e.who.length || UNITS[e.name]), { name, who: [u.id], left: mine + 1 }];
      shows.push({ id: u.id, text: name, tone: 'heal unit' });
    }
    say(b, `${on} on ${to.name} for ${turns} turns.${shows[1] ? ` ${u.name} gets ${mine}.` : ''}`);
    return { fresh, shows };
  }
  const part = healShare(name, u.a.TIME, u.lvl), shows = (t.target === 'party' ? alive(b, 'party').filter(x => x.hp < x.maxHp) : [to]).map(x => heal(x, roundUp(x.maxHp * part)));
  if (t.target === 'ally' && to !== u && gearSum(u, 'shared') && u.hp < u.maxHp) shows.push(heal(u, roundUp(u.maxHp * part * gearSum(u, 'shared'))));
  say(b, t.target === 'party' ? `${on}: up to ${share(part)} of max HP each.` : `${on} on ${to.name}: ${shows[0].text} HP.`);
  return { shows };
}

function choke(g, u) {
  const b = g.battle, e = b.effects.find(e => e.gas); if (!e || u.side !== 'party' || u.hp <= 0 || u.away || u.row !== e.gas || !alive(b, 'enemy').length) return [];
  const d = roundUp(u.maxHp * BOSS_MOVES[e.name].gases);
  say(b, `${u.name} loses ${d} HP in the ${e.name}.` + hurt(g, u, d, true));
  return [{ id: u.id, text: '-' + d, tone: 'hurt' }];
}
function wreck(g) {
  const b = g.battle, w = b.units.find(u => u.side === 'ward' && u.hp <= 0 && !u.broken); if (!w) return [];
  w.broken = true;
  const l = alive(b, 'party').map(x => [x, roundUp(x.maxHp * WARD.loss)]);
  say(b, `Without ${w.name} everyone loses ${share(WARD.loss)} of max HP.` + l.map(([x, d]) => hurt(g, x, d, true)).join(''));
  return l.map(([x, d]) => ({ id: x.id, text: '-' + d, tone: 'hurt' }));
}
function endTurn(g, u, charge, fresh) {
  const b = g.battle, turned = [...choke(g, u), ...wreck(g), ...newPhases(g), ...merge(b, isSolo(g))];
  scatter(b);
  if (!b.units.some(x => x.print && !x.copy && x.hp > 0)) b.units = b.units.filter(x => !x.copy);
  tick(b, fresh);
  dress(g);
  if (b.units.some(x => x.dismissed && x.expelled) && !b.effects.some(e => e.expelled)) { say(b, comeBack(b).trim()); }
  u.wait = waitFor(u, charge, b) * (u.told ? ENEMIES[u.type].pace || 1 : 1);
  if (!alive(b, 'enemy').length && b.later?.length && alive(b, 'party').length) {
    say(b, `${b.later.length === 3 ? 'Three' : b.later.length} more enemies arrive.`);
    b.later.forEach(x => x.wait = waitFor(x, CHARGE.normal, b)); b.units.push(...b.later); b.later = [];
  }
  if (!alive(b, 'enemy').length) win(g);
  else if (!alive(b, 'party').length) { g.screen = 'lost'; return turned; }
  else for (;;) {
    nextTurn(b);
    const x = unit(b, b.now); if (x.side === 'party') turned.push(...payToll(g, x, Math.random));
    if (x.hp > 0) return [...turned, ...regain(b)];
    if (!alive(b, 'party').length) { g.screen = 'lost'; return turned; }
  }
  return [];
}

function dress(g) {
  const b = g.battle;
  if (b.units.some(u => !!u.bare !== b.effects.some(e => e.bare === u.id))) withSpeed(b, () => b.units.forEach(u => {
    if (u.side !== 'party') return;
    u.bare = b.effects.some(e => e.bare === u.id);
    const c = g.chars.find(c => c.name === u.name); u.a = fullAttrs(u.bare ? { ...c, gear: [] } : c);
  }));
}
function print(b, u) {
  const n = phaseOf(u).copies, old = prints(b, u).map(x => x.id), next = Math.max(...b.units.map(x => x.side === 'enemy' ? +x.id.slice(1) + 1 : 0));
  const mix = l => l.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  if (!old.includes(u.id)) old.push(u.id);
  goHome(b, u);
  const ids = mix(Array.from({ length: n + 1 }, (_, i) => 'e' + (next + i))), lanes = mix([0, 1, 2, 3]).slice(0, n + 1), was = u.id, on = b.effects.filter(e => e.who.includes(was));
  b.units = b.units.filter(x => !x.copy);
  u.print = (u.print || 0) + 1; u.id = ids[0]; u.lane = lanes[0]; if (b.now === was) b.now = u.id;
  const all = [u, ...ids.slice(1).map((id, i) => ({ ...u, id, lane: lanes[i + 1], hp: 1, copy: true }))];
  b.units = [...b.units.filter(x => x !== u), ...mix(all)];
  b.effects = b.effects.map(e => { const who = e.who.filter(id => !old.includes(id)); return { ...e, who: on.includes(e) ? [...who, ...ids] : who }; }).filter(e => e.who.length || UNITS[e.name]);
  for (const k in b.aims) if (old.includes(b.aims[k])) delete b.aims[k];
  return old;
}
function masked(b, was, shows, own) {
  const u = b?.units.find(x => x.print && !x.copy); if (!u || !hidden(b, u) || !own && u.print === was.print) return shows;
  const now = prints(b, u).map(x => x.id), told = new Set();
  return shows.flatMap(x => { if (![...was.ids, ...now].includes(x.id)) return [x]; const k = x.text + x.tone; if (told.has(k)) return []; told.add(k); return now.map(id => ({ ...x, id })); });
}
const pictured = b => { const l = b.units.filter(x => ENEMIES[x.type]?.phases?.some(p => p.copies)); return { print: l.find(x => !x.copy)?.print, ids: l.map(x => x.id) }; };
const coveredBy = (to, taker) => taker === to ? '' : `, covered by ${taker.name}`;
function act(g, name, targetId, rnd = Math.random) {
  const b = g.battle, was = pictured(b), u = unit(b, b.now), don = inDen(b) && b.units.find(x => ENEMIES[x.type]?.endless), bruises = don?.hits || 0, foes = u.side === 'party' ? alive(b, 'enemy').map(x => [x, x.hp]) : [], shows = masked(b, was, carry(g, name, targetId, rnd));
  if (don && u.side === 'party') collect(b, u, don, shows, (don.hits || 0) > bruises || !!ABILITIES[name]?.over, rnd);
  for (const [x, hp] of foes) if (x.hp < hp || x === don && (don.hits || 0) > bruises) b.units.forEach(y => { if (y.side !== 'party' || y === u) return; const l = (y.near ??= {})[x.id] ||= []; if (!l.includes(u.id)) l.push(u.id); });
  delete u.near;
  if (traitOf(u).light) u.lights = foes.filter(([x, hp]) => x.hp < hp || x === don && (don.hits || 0) > bruises).map(([x]) => x.id);
  u.turns = turnOf(u);
  return shows;
}
function speak(b, u, kind, rnd = Math.random) {
  const l = DEN.lines[kind], can = l.length > 1 ? l.filter(x => x !== b.said?.[kind]) : l, text = can[Math.floor(rnd() * can.length)];
  (b.said ??= {})[kind] = text; b.speech = { id: u.id, text, n: (b.speech?.n || 0) + 1 };
}
function earn(b, don, d, id, shows) { const n = lootFor(don, d); b.loot += n; shows.push({ id, text: `+${n} T`, tone: 'tok', tokens: n }); }
function collect(b, u, don, shows, struck, rnd) {
  if (don.due) { earn(b, don, don.due, u.id, shows); don.due = 0; }
  if (struck) { b.blows++; speak(b, don, 'hurt', rnd); }
}
function donPlan(b, u, rnd = Math.random) {
  if (u.plan) return u.plan;
  const name = pick(ENEMIES[u.type].uses, rnd);
  speak(b, u, name === 'Throw Drone' ? 'drone' : 'attack', rnd);
  return u.plan = { name, aim: aimAt(u, alive(b, 'party'), rnd).id };
}
function donAct(g, u, rnd) {
  const b = g.battle, { name, aim } = donPlan(b, u, rnd), l = alive(b, 'party'), to = l.find(x => x.id === aim) || aimAt(u, l, rnd), taker = takerOf(b, to), shows = [];
  delete u.plan;
  const parts = split(b, u, taker, damage(u, to, name, b, taker, roll(rnd)), move(name).kind);
  say(b, `${u.name} uses ${name} on ${to.name}${coveredBy(to, taker)}: ${parts[0]} damage.` + strikeBack(g, u, taker, parts, shows));
  if (u.due) { earn(b, u, u.due, u.id, shows); u.due = 0; }
  u.step = (u.step || 0) + 1; u.hard = DEN.growth ** u.step;
  return [...shows, ...endTurn(g, u, CHARGE.normal)];
}
function carry(g, name, targetId, rnd) {
  const b = g.battle, u = unit(b, b.now), to = unit(b, targetId);
  let charge = CHARGE.normal, shows = [], line, fresh, price;
  if (name === OPEN) { name = openOf(b, u); price = gearSum(u, 'source'); }
  if (u.side === 'party') b.last = sortOf(name) || b.last;
  if (u.side === 'party' && ABILITIES[name]) b.skill = { name, power: ABILITIES[name].power ? powerOf(u, name) * (to ? resonance(u, name, to) : 1) : 0 };
  const pupil = u.side === 'party' && move(name)?.power && b.units.find(x => x.hp > 0 && ENEMIES[x.type]?.trains), lesson = pupil && attackOf(u, name).attr;
  if (u.side === 'party' && move(name)?.power) fill(g, METER.deal * (move(name).meter || 1) * meterOf(u));
  const clerk = u.side === 'party' && b.units.find(x => x.quota && x.hp > 0), done = clerk && (name === 'Execute' ? b.collab.exp : name === 'Collaborate' && targetId.execute ? (b.collab?.exp || NO_EXP).map((x, i) => i === targetId.i ? targetId.exp : x) : null);
  const marked = clerk && !clerk.quota.includes(u.id) && !!(done ? UNITS[unitOf(done)]?.power : move(name)?.power);
  if (marked) clerk.quota = [...clerk.quota, u.id];
  if (u.side === 'party' && ATTACKS[name]) b.units.forEach(x => { if (x.hp > 0 && phaseOf(x)?.cycle.includes('Report')) x.pages = Math.min(BOSS_MOVES.Report.most, (x.pages || 0) + 1); });
  if (ATTACKS[name]) {
    const taker = takerOf(b, to), luck = luckOf(u, rnd), parts = split(b, u, taker, damage(u, to, name, b, taker, luck), ATTACKS[name].kind);
    charge = ATTACKS[name].charge;
    if (u.side === 'party') u.mp -= mpOf(u, name);
    line = `${u.name} uses ${name} on ${to.name}${coveredBy(to, taker)}: ${parts[0]} damage.${doubled(luck) ? ` The ${GEAR.geiger.name} doubles it.` : ''}` + strikeBack(g, u, taker, parts, shows, luck);
    const near = name === 'Cast' ? 0 : gearSum(u, 'circle'), round = near ? alive(b, 'enemy').filter(x => x !== taker && Math.abs(x.lane - taker.lane) === 1) : [];
    if (round.length) {
      const more = round.map(x => { const luck = luckOf(u, rnd); return [x, roundUp(damage(u, x, name, b, x, luck) * near), luck]; });
      line += ` The circle hits ${more.map(([x, d]) => `${x.name} ${d}`).join(', ')}.` + more.map(([x, d, luck]) => { shows.push({ id: x.id, text: dealt(d, luck), tone: 'hurt' }); return hurt(g, x, d); }).join('');
    }
    const mp = name === 'Cast' || u.side !== 'party' ? 0 : Math.min(gearSum(u, 'gain') + hitMp(b), u.maxMp - u.mp);
    if (mp > 0) { u.mp += mp; shows.push({ id: u.id, text: `+${mp} MP`, tone: 'mp' }); line += ` ${u.name} gains ${mp} MP.`; }
  } else if (ABILITIES[name]) {
    charge = ABILITIES[name].charge;
    ({ shows, fresh } = useAbility(g, u, name, to, rnd, price));
  } else if (ITEMS[name]) {
    g.items[name]--; charge = CHARGE.normal * (traitOf(u).item || 1);
    const n = applyItem(name, to), what = name === 'Battery' ? 'MP' : 'HP';
    if (name === 'Catalyst') to.wait = waitFor(to, CHARGE.normal, b);
    line = `${u.name} uses ${name} on ${to.name}: +${n} ${what}.`;
    shows = [{ id: to.id, text: '+' + n, tone: 'heal' }];
    const mine = name !== 'Catalyst' && to !== u && gearSum(u, 'shared') ? applyItem(name, u, gearSum(u, 'shared')) : 0;
    if (mine) { shows.push({ id: u.id, text: `+${mine}${what === 'MP' ? ' MP' : ''}`, tone: what === 'MP' ? 'mp' : 'heal' }); line += ` ${u.name} gets ${mine}.`; }
  } else if (name === 'Defend') {
    u.guard = true; line = `${u.name} defends.`;
  } else if (name === 'Row') {
    u.row = otherRow(u.row); charge = CHARGE.light; line = `${u.name} moves to the ${rowName(u.row)} row.`;
  } else if (name === 'Swap') {
    trade(u, to); charge = CHARGE.light; line = `${u.name} trades places with ${to.name}.`;
  } else if (name === 'Collaborate') {
    const c = b.collab || { exp: NO_EXP, by: [], from: NO_EXP.map(() => null) }, exp = c.exp.map((x, i) => i === targetId.i ? targetId.exp : x);
    const from = c.from.map((x, i) => i !== targetId.i ? x : targetId.exp ? u.id : null);
    b.collab = exp.some(x => x) ? { exp, by: c.by.includes(u.id) ? c.by : [...c.by, u.id], from } : null;
    charge = targetId.execute ? COLLAB.joinExecute : COLLAB.join;
    if (targetId.execute) ({ shows, fresh } = execute(g, u, rnd));
    else line = b.collab ? `${u.name} ${c.by.length ? 'joins' : 'starts'} the collaboration.` : `${u.name} clears the collaboration.`;
  } else if (name === 'Execute') {
    charge = COLLAB.execute;
    ({ shows, fresh } = execute(g, u, rnd));
  } else if (name === 'Flee') { flee(g); return []; }
  u.streak = name === 'Exponential' ? (stepOf(u, ABILITIES[name]) + 1) % ABILITIES[name].climb.length : 0;
  if (line) say(b, line);
  if (pupil) pupil.trained = lesson;
  const after = endTurn(g, u, charge, fresh);
  return [...shows, ...marked && clerk.quota ? [{ id: u.id, text: 'Written down', tone: 'cost' }] : [], ...after];
}

function pick(weights, rnd) {
  let r = rnd() * Object.values(weights).reduce((a, b) => a + b, 0);
  for (const k in weights) if ((r -= weights[k]) < 0) return k;
  return Object.keys(weights)[0];
}
function aimAt(u, l, rnd) {
  const near = l.filter(x => sameLane(u, x)), facing = near.length > 1 ? near[Math.floor(rnd() * near.length)] : near[0];
  const x = facing && rnd() < LANE.aim ? facing : l[Math.floor(rnd() * l.length)];
  const bait = l.find(y => traitOf(y).aim);
  if (!bait || x === bait) return x;
  const p = facing ? (bait === facing ? LANE.aim : 0) + (1 - LANE.aim) / l.length : 1 / l.length, more = Math.min(1, p * traitOf(bait).aim);
  return rnd() < (more - p) / (1 - p) ? bait : x;
}
const bossNext = (u, hp = u.hp) => {
  const t = ENEMIES[u.type], p = t?.phases && phaseAt(u, hp), c = t?.phases ? u.rush && t.phases[p].rush || t.phases[p].cycle : t?.cycle;
  const name = c && c[(p > (u.phase || 0) ? 0 : u.step || 0) % c.length];
  return u.holds && BOSS_MOVES[name].swallows ? BOSS_MOVES[name].instead : name;
};
const phaseAt = (u, hp = u.hp) => Math.max(u.phase || 0, ENEMIES[u.type].phases.findLastIndex(p => p.last ? u.last : hp <= u.maxHp * (p.below ?? 1)));
const phaseOf = u => ENEMIES[u.type]?.phases?.[u.phase || 0];
function newPhases(g) {
  const b = g.battle;
  b.units.forEach(u => { if (ENEMIES[u.type]?.duo && u.hp > 0) u.last = b.units.some(x => x !== u && ENEMIES[x.type]?.duo && x.hp <= 0); });
  const l = alive(b, 'enemy').filter(u => ENEMIES[u.type].phases && !u.copy && phaseAt(u) > (u.phase || 0));
  if (l.length) withSpeed(b, () => l.forEach(u => {
    const lost = bossNext({ ...u, hp: u.maxHp });
    u.phase = phaseAt(u); u.step = 0; u.blade = u.list = u.quota = null; goHome(b, u); u.row = phaseOf(u).row || u.row;
    say(b, `${BOSS_MOVES[lost].loud ? `${lost} is interrupted! ` : ''}${u.name} changes: ${phaseOf(u).name}.${u.holds ? free(b, u) : ''}${comeBack(b)}${phaseOf(u).guards ? ` ${phaseOf(u).guards} ${ENEMIES[u.type].follows}s step in front.` : ''}${phaseOf(u).opens && b.effects.some(e => e.locked) ? ' Every lock opens.' : ''}`);
    if (phaseOf(u).opens) b.effects = b.effects.filter(e => !e.locked);
    b.effects = b.effects.filter(e => !e.gas);
  }));
  const shows = l.flatMap(u => [...protect(g, u), ...reinforce(b, u)]);
  l.forEach(u => [0, 2].slice(0, phaseOf(u).guards || 0).forEach(lane => join(b, u, lane)));
  l.forEach(u => { if (phaseOf(u).copies) { print(b, u); say(b, 'Four of him stand there now. Only one is real.'); } });
  if (l.length) alive(b, 'party').forEach(x => {
    const mp = Math.min(roundUp(x.maxMp * gearSum(x, 'melt')), x.maxMp - x.mp);
    if (mp > 0) { x.mp += mp; shows.push({ id: x.id, text: `+${mp} MP`, tone: 'mp' }); say(b, `${x.name} gains ${mp} MP from the phase transition.`); }
  });
  return [...l.map(u => ({ id: u.id, text: phaseOf(u).name, tone: 'phase' })), ...shows];
}
function merge(b, solo) {
  const l = b.units.filter(u => ENEMIES[u.type]?.duo); if (!l.length || l.some(u => u.hp > 0)) return [];
  const type = ENEMIES[l[0].type].merges, made = makeEnemy(type, l[0].lvl), ids = l.map(u => u.id);
  const x = { ...BATTLES[b.index]?.rush ? harden(made, solo) : made, id: 'e' + (Math.max(...b.units.map(u => u.side === 'enemy' ? +u.id.slice(1) : 0)) + 1), name: type, lane: enemyLane(0, 1), from: ids };
  b.units = [...b.units.filter(u => !l.includes(u)), x];
  b.effects = b.effects.map(e => { const foes = UNITS[e.name]?.foes || UNITS[e.name]?.dose, who = e.who.filter(id => !ids.includes(id)); return { ...e, who: foes ? [...who, x.id] : who }; }).filter(e => e.who.length);
  x.wait = waitFor(x, CHARGE.normal, b);
  say(b, `The two bodies melt together. ${type} rises.`);
  return [{ id: x.id, text: type, tone: 'phase' }];
}
function protect(g, u) {
  const b = g.battle, w = wardOf(b);
  if (phaseOf(u).ward) { b.units = [...b.units.filter(x => x.side !== 'ward'), makeWard(u.lvl)]; say(b, `${WARD.name} is brought to your side. Protect her.`); return []; }
  if (!w) return [];
  b.units = b.units.filter(x => x !== w);
  b.effects = b.effects.map(e => ({ ...e, who: e.who.filter(id => id !== w.id) })).filter(e => e.who.length || UNITS[e.name]);
  g.meter = METER.full; g.active = true;
  say(b, `${w.name} is safe. She fills the meter for Collaborate.`);
  return alive(b, 'party').map(x => ({ id: x.id, text: 'Meter full', tone: 'heal' }));
}
function reinforce(b, u) {
  const { follows } = ENEMIES[u.type], { row } = ENEMIES[follows] || {}, n = (phaseOf(u).squad || 0) - alive(b, 'enemy').filter(x => x.type === follows).length;
  for (let i = 0; i < n; i++) join(b, u, [phaseOf(u).post, ...FOLLOW].find(k => k >= 0 && !alive(b, 'enemy').some(x => (x.row === row || x.home === row) && x.lane === k)));
  if (n > 0) say(b, `${n > 1 ? 'Two' : 'One'} ${n > 1 ? follows + 's come' : follows + ' comes'} in.`);
  return [];
}
const leaderOf = (b, u) => b.units.find(x => ENEMIES[x.type]?.follows === u.type);
function scatter(b) {
  const gone = alive(b, 'enemy').filter(u => { const x = leaderOf(b, u); return x && (x.hp <= 0 || phaseOf(x)?.alone); });
  if (!gone.length) return;
  const { leave } = ENEMIES[leaderOf(b, gone[0]).type];
  b.units = b.units.filter(u => !gone.includes(u));
  b.effects = b.effects.filter(e => !BOSS_MOVES[e.name]?.followers);
  say(b, leave);
}
function join(b, u, lane) {
  const type = ENEMIES[u.type].follows, l = alive(b, 'enemy').filter(x => x.type === type);
  const x = { ...makeEnemy(type, u.lvl), id: 'e' + Math.max(...b.units.map(x => x.side === 'enemy' ? +x.id.slice(1) + 1 : 0)), row: ENEMIES[type].row, lane, name: ENEMIES[type].only ? type : `${type} ${[...'ABCD'].find(c => !l.some(x => x.name.endsWith(' ' + c)))}` };
  x.wait = waitFor(x, CHARGE.normal, b); b.units.push(x);
  return x;
}
function callIn(b, u) {
  const type = ENEMIES[u.type].follows, l = alive(b, 'enemy').filter(x => x.type === type);
  if (l.length >= (phaseOf(u)?.calls || 0)) return;
  const { row } = ENEMIES[type], x = join(b, u, FOLLOW.find(n => !alive(b, 'enemy').some(x => (x.row === row || x.home === row) && x.lane === n)));
  say(b, `${u.name} calls in ${x.name}.`);
}
const PREFER = .7;
function foeAim(b, u, l, rnd) {
  const x = leaderOf(b, u), marked = x && l.find(y => b.effects.some(e => e.accused === y.id && BOSS_MOVES[e.name].together)), w = x && phaseOf(x)?.prefers === 'ward' && wardOf(b);
  return marked || (w && rnd() < PREFER ? w : aimAt(u, l, rnd));
}
function bossAim(b, u, l, rnd) {
  const accused = l.find(x => b.effects.some(e => e.accused === x.id)); if (accused) return accused;
  if (phaseOf(u)?.prefers === 'ward' && wardOf(b) && rnd() < PREFER) return wardOf(b);
  const { prefers } = phaseOf(u) || {}, by = b.collab?.by || [];
  const best = prefers === 'weakest' ? [weakest(l)] : prefers === 'strongest' ? [l.reduce((m, x) => x.hp > m.hp ? x : m)] : prefers === 'heaviest' ? [l.reduce((m, x) => x.a.MASS > m.a.MASS ? x : m)] : prefers === 'builders' ? l.filter(x => by.includes(x.id)) : prefers === 'front' ? l.filter(x => x.row === 'front') : prefers === 'magic' ? l.filter(x => x.skills.some(n => n && isMagic(n))) : [];
  return best.length && rnd() < PREFER ? best[Math.floor(rnd() * best.length)] : aimAt(hidden(b, u) ? { ...u, lane: undefined } : u, l, rnd);
}
function lockAim(b, l, rnd) {
  const can = l.filter(x => openSkills(b, x).length);
  return rnd() < PREFER ? can.reduce((m, x) => x.mp > m.mp ? x : m) : can[Math.floor(rnd() * can.length)];
}
const bossMove = (b, u, hp) => {
  const name = bossNext(u, hp), t = BOSS_MOVES[name], l = alive(b, 'party');
  if (t && (t.scrapes && !scraped(b, u) || t.strips && ENEMIES[u.type].plain && !l.some(x => worn(x).some(Boolean)) || t.shuffles && l.length < 2)) return ENEMIES[u.type].plain;
  return t && (t.seizes && !wanted(b, u) || t.strips && !l.some(x => worn(x).some(Boolean)) || t.forbids === true && !b.last || t.smashes && !wardOf(b) || t.lights && alive(b, 'enemy').some(x => x.type === ENEMIES[u.type].follows) || t.remaps && l.length < 2 || t.dismisses && (l.length < 2 || b.units.some(x => x.dismissed)) || t.target === 'lanes' && !u.blade || t.swallows && l.length < 2 || t.locks && !l.some(x => openSkills(b, x).length)) ? t.instead : name;
};
function scraped(b, u) {
  const t = ABILITIES[b.skill?.name], own = alive(b, 'enemy');
  return t && (t.power || (t.cover ? own.length > 1 : t.heal ? own.some(x => x.hp < x.maxHp) : t.turns)) ? t : null;
}
function scrape(g, u, l, rnd) {
  const b = g.battle, t = scraped(b, u), { name, power } = b.skill, m = BOSS_MOVES.Scrape, shows = [], on = `${u.name} scrapes ${name}`;
  if (t.power) {
    const kind = isMagic(name) ? 'magic' : 'physical', atk = Math.max(...ATTRS.slice(0, 3).map(k => u.a[k])), done = [];
    let falls = '';
    const factorFor = x => Math.min(m.most, power) * m.power * forceOf(u) * laneBonus(u, x, b) * (1 + bonus(b, u, kind + ' damage'));
    if (t.over) {
      const x = bossAim(b, u, l, rnd), y = takerOf(b, x);
      lay(b, name, y, { atk, kind, factor: factorFor(x) });
      say(b, `${on} on ${x.name}${coveredBy(x, y)}, for ${t.over} turns of their own.`);
      return [{ id: y.id, text: name, tone: 'cost' }, ...endTurn(g, u, t.charge)];
    }
    const blow = (x, part = 1, direct) => {
      const y = direct || (part < 1 || t.target === 'enemies' ? x : takerOf(b, x)), d = hit(atk, y, kind, factorFor(x) * part, b, roll(rnd)), parts = split(b, u, y, d, kind);
      done.push(`${y.name} ${parts[0]}`); falls += strikeBack(g, u, y, parts, shows); return y;
    };
    if (t.spin) sweepOf(b, bossAim(b, u, l, rnd)).forEach((x, i) => blow(x, spun(name, i), x));
    else if (t.target === 'enemies') {
      if (switchOff(b)) { say(b, `${on}, but the ${GEAR.offswitch.name} turns it off.`); return endTurn(g, u, t.charge); }
      l.forEach(x => blow(x));
    } else {
      const x = bossAim(b, u, l, rnd), chain = t.chain ? chainOf(b, takerOf(b, x), name).slice(1) : [], y = blow(x);
      chain.forEach((z, i) => blow(z, t.chain[i]));
      if (t.from && x.hp > 0 && y === x) x.row = otherRow(t.from);
      if (t.push && y.hp > 0 && !y.pushed) { y.wait += waitFor(y, t.push, b); y.pushed = true; shows.push({ id: y.id, text: 'Delayed', tone: 'cost' }); }
      const left = t.second ? alive(b, 'party') : [];
      if (left.length) blow(left[Math.floor(rnd() * left.length)]);
    }
    say(b, `${on}: ${done.join(', ')} damage.${falls}`);
    return [...shows, ...endTurn(g, u, t.charge)];
  }
  const own = alive(b, 'enemy'), worst = own.reduce((p, x) => x.hp / x.maxHp < p.hp / p.maxHp ? x : p);
  if (t.heal) {
    const n = roundUp(maxHp(u.lvl) * exact(t.heal * m.heal)), to = t.target === 'party' ? own : [worst];
    to.forEach(x => shows.push(heal(x, n)));
    say(b, `${on}. ${to.map(x => x.name).join(' and ')} ${to.length > 1 ? 'regain' : 'regains'} up to ${n} HP.`);
    return [...shows, ...endTurn(g, u, t.charge)];
  }
  if (t.cover) { b.units.forEach(x => { if (x.side === 'enemy') x.cover = x === u; }); say(b, `${on} and takes the hits aimed at ${own.find(x => x !== u).name}.`); return [{ id: u.id, text: name, tone: 'heal unit' }, ...endTurn(g, u, t.charge)]; }
  const to = t.target === 'enemy' ? bossAim(b, u, l, rnd) : worst, fresh = { name, who: [to.id], left: t.turns };
  b.effects = [...b.effects.map(e => e.name === name && e.who.includes(to.id) ? { ...e, who: e.who.filter(id => id !== to.id) } : e).filter(e => e.who.length || UNITS[e.name]), fresh];
  say(b, `${on} on ${to.name} for ${t.turns} turns.`);
  return [{ id: to.id, text: name, tone: t.target === 'enemy' ? 'cost' : 'heal unit' }, ...endTurn(g, u, t.charge, fresh)];
}
function switchOff(b) {
  if (b.switched || !alive(b, 'party').some(x => gearSum(x, 'off'))) return false;
  return b.switched = true;
}
const wanted = (b, u) => u.list?.map(id => unit(b, id)).find(x => x && x.hp > 0 && !x.away);
const weakest = l => l.reduce((m, x) => x.hp < m.hp ? x : m);
function bossAct(g, u, rnd) {
  const b = g.battle, l = alive(b, 'party'), name = bossMove(b, u), t = BOSS_MOVES[name], shows = [];
  u.step = (u.step || 0) + 1; u.told = !!t.warns;
  prints(b, u).forEach(x => x.step = u.step);
  callIn(b, u);
  const { regrows, burns } = phaseOf(u) || {};
  if (regrows && u.hp < u.maxHp) { const x = heal(u, roundUp(u.maxHp * regrows)); shows.push(x); say(b, `${u.name} regains ${x.text.slice(1)} HP from ${phaseOf(u).name}.`); }
  if (burns && u.hp > 1) { const d = Math.min(u.hp - 1, roundUp(u.maxHp * burns)); hurt(g, u, d, true); shows.push({ id: u.id, text: '-' + d, tone: 'hurt' }); say(b, `${u.name} loses ${d} HP to ${phaseOf(u).name}.`); }
  const pals = t.followers ? alive(b, 'enemy').filter(x => x.type === ENEMIES[u.type].follows) : [];
  if (pals.length) {
    const fresh = { name, value: t.value, who: pals.map(x => x.id), left: t.turns };
    b.effects = [...b.effects.filter(e => e.name !== name), fresh];
    say(b, `${u.name} uses ${name}. ${pals.map(x => x.name).join(' and ')} hit${pals.length > 1 ? '' : 's'} ${Math.round(t.value * 100)}% harder for ${t.turns} turns.`);
    return [...pals.map(x => ({ id: x.id, text: name, tone: 'heal unit' })), ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.scrapes) return scrape(g, u, l, rnd);
  if (t.shuffles) {
    const mix = l.map(x => [rnd(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), was = mix.map(x => ({ row: x.row, lane: x.lane, wait: x.wait }));
    mix.forEach((x, i) => Object.assign(x, was[(i + 1) % mix.length]));
    say(b, `${u.name} uses ${name}. Everyone has a new place and a new turn.`);
    return [...l.map(x => ({ id: x.id, text: 'Disrupted', tone: 'cost' })), ...endTurn(g, u, t.charge)];
  }
  if (t.power && t.target === 'enemies' && !t.noted && switchOff(b)) {
    say(b, `${u.name} uses ${name}, but the ${GEAR.offswitch.name} turns it off.`);
    return [...l.map(x => ({ id: x.id, text: 'Off', tone: 'heal' })), ...endTurn(g, u, t.charge)];
  }
  if (t.forbids) {
    const fresh = { name, who: l.map(x => x.id), bans: t.forbids === true ? b.last : t.forbids, left: t.turns };
    b.effects = [...b.effects.filter(e => !e.bans), fresh];
    say(b, `${u.name} uses ${name}. No one can use ${BANNED[fresh.bans]} for ${t.turns} turns.`);
    return [...l.map(x => ({ id: x.id, text: 'Banned', tone: 'cost' })), ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.gases) {
    const n = l.filter(x => x.row === 'front').length * 2 - l.length, row = !n || rnd() >= PREFER ? (rnd() < .5 ? 'front' : 'back') : n > 0 ? 'front' : 'back', fresh = { name, who: l.map(x => x.id), gas: row, left: t.turns };
    b.effects = [...b.effects.filter(e => !e.gas), fresh];
    say(b, `${u.name} uses ${name}. It fills the ${rowName(row)} row for ${t.turns} turns.`);
    return [...l.filter(x => x.row === row).map(x => ({ id: x.id, text: 'Gas', tone: 'cost' })), ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.lists) {
    const first = bossAim(b, u, l, rnd), others = l.filter(x => x !== first), to = [first];
    while (to.length < t.lists && others.length) to.push(...others.splice(Math.floor(rnd() * others.length), 1));
    u.list = to.map(x => x.id);
    say(b, `${u.name} uses ${name}. He will come for ${to.map(x => x.name).join(', then ')}.`);
    return [...to.map((x, i) => ({ id: x.id, text: `Number ${i + 1}`, tone: 'cost' })), ...endTurn(g, u, t.charge)];
  }
  if (t.notes) {
    u.quota = [];
    say(b, `${u.name} uses ${name}. Everyone who attacks before his next turn is written down.`);
    return endTurn(g, u, t.charge);
  }
  if (t.prints) {
    print(b, u);
    say(b, `${u.name} uses ${name}. Four of him again, all in new places.`);
    return endTurn(g, u, t.charge);
  }
  if (t.strips) {
    const can = l.filter(x => worn(x).some(Boolean)), x = can[Math.floor(rnd() * can.length)], fresh = { name, who: [x.id], bare: x.id, left: t.turns };
    let blow = '';
    if (t.power) { const y = takerOf(b, x), parts = split(b, u, y, damage(u, x, name, b, y, roll(rnd)), t.kind); blow = ` ${y.name} takes ${parts[0]} damage.` + strikeBack(g, u, y, parts, shows); }
    if (x.hp <= 0) { say(b, `${u.name} uses ${name}.${blow}`); return [...shows, ...endTurn(g, u, t.charge)]; }
    b.effects = [...b.effects.filter(e => !e.bare), fresh];
    say(b, `${u.name} uses ${name}.${blow} The equipment of ${x.name} does nothing for ${t.turns} turns.`);
    return [...shows, { id: x.id, text: t.word || 'Retouched', tone: 'cost' }, ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.accuses) {
    const x = bossAim(b, u, l, rnd), fresh = { name, who: [x.id], accused: x.id, left: t.turns };
    b.effects = [...b.effects.filter(e => !e.accused), fresh];
    say(b, `${u.name} uses ${name} on ${x.name}. ${t.together ? 'All enemies go' : 'All his attacks go'} there for ${t.turns} turns.`);
    return [{ id: x.id, text: t.together ? 'Surrounded' : 'Accused', tone: 'cost' }, ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.raises) {
    const first = bossAim(b, u, l, rnd), others = l.filter(x => x !== first), to = [first];
    while (to.length < t.raises && others.length) to.push(...others.splice(Math.floor(rnd() * others.length), 1));
    u.blade = to.map(x => x.lane);
    say(b, `${u.name} uses ${name}. The blade hangs over ${to.map(x => x.name).join(' and ')}. Trade places before it falls.`);
    return [...to.map(x => ({ id: x.id, text: 'Blade above', tone: 'cost' })), ...endTurn(g, u, t.charge)];
  }
  if (t.dismisses) {
    const x = bossAim(b, u, l, rnd), fresh = t.turns && { name, who: [x.id], expelled: x.id, left: t.turns };
    Object.assign(x, { away: true, dismissed: true, expelled: !!t.turns, guard: false, cover: false, streak: 0 });
    if (fresh) b.effects = [...b.effects, fresh];
    b.vacant = fresh ? null : { id: x.id }; if (!standIns(g).length) b.vacant = null;
    say(b, `${u.name} uses ${name}. ${x.name} has to leave${fresh ? ` for ${t.turns} turns` : ' until the next phase'}.`);
    return endTurn(g, u, t.charge, fresh);
  }
  if (t.lights) {
    join(b, u, 2);
    say(b, `${u.name} uses ${name}. They light a bonfire of books.`);
    return endTurn(g, u, t.charge);
  }
  if (t.boycotts) {
    const fresh = { name, who: l.map(x => x.id), boycott: true, left: t.turns };
    b.effects = [...b.effects.filter(e => !e.boycott), fresh]; b.units.forEach(x => x.cover = false);
    say(b, `${u.name} uses ${name}. Nobody can help anyone else for ${t.turns} turns, or until a unit is executed.`);
    return endTurn(g, u, t.charge, fresh);
  }
  if (t.steals) {
    const can = Object.keys(ITEMS).filter(k => g.items[k]), k = can[Math.floor(rnd() * can.length)];
    if (k) { g.items[k]--; (b.taken ??= {})[k] = (b.taken[k] || 0) + 1; }
    say(b, `${u.name} uses ${name}. ${k ? `He takes a ${k}. You get it back when you win.` : 'You have no items to take.'}`);
    return [...k ? [{ id: u.id, text: `Took ${k}`, tone: 'cost' }] : [], ...endTurn(g, u, t.charge)];
  }
  if (t.remaps) {
    const i = Math.floor(rnd() * l.length), to = [l[i], l[(i + 1 + Math.floor(rnd() * (l.length - 1))) % l.length]];
    trade(...to);
    say(b, `${u.name} uses ${name}. ${to.map(x => x.name).join(' and ')} trade places.`);
    return [...to.map(x => ({ id: x.id, text: 'Remapped', tone: 'cost' })), ...endTurn(g, u, t.charge)];
  }
  if (t.chills) {
    const x = bossAim(b, u, l, rnd), fresh = { name, value: t.value, who: [x.id], left: t.turns };
    withSpeed(b, () => b.effects = [...b.effects.filter(e => e.name !== name), fresh]);
    say(b, `${u.name} uses ${name} on ${x.name}, who is ${lower(t.value)} slower for ${t.turns} turns.`);
    return [{ id: x.id, text: 'Slowed', tone: 'cost' }, ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.times || t.near) {
    const first = t.any ? null : bossAim(b, u, l, rnd), done = [];
    let falls = '';
    const blow = (x, y, part = 1) => { const p = split(b, u, y, roundUp(damage(u, x, name, b, y, roll(rnd)) * part), t.kind); done.push(`${y.name} ${p[0]}`); falls += strikeBack(g, u, y, p, shows); };
    for (let i = 0; i < (t.times || 1) && u.hp > 0; i++) {
      const left = alive(b, 'party'), x = t.any ? left[Math.floor(rnd() * left.length)] : first;
      if (x?.hp > 0) blow(x, takerOf(b, x));
    }
    if (t.near) l.filter(x => x !== first && x.hp > 0 && Math.abs(x.lane - first.lane) === 1).forEach(x => blow(x, x, t.near));
    say(b, `${u.name} uses ${name}: ${done.join(', ')} damage.${falls}`);
    return [...shows, ...endTurn(g, u, t.charge)];
  }
  if (t.halves) {
    g.meter = Math.floor(g.meter * (1 - t.halves)); g.active &&= g.meter >= METER.cost;
    say(b, `${u.name} uses ${name}. The meter for Collaborate drops to ${g.meter}%.`);
    return endTurn(g, u, t.charge);
  }
  if (t.locks) {
    const to = t.all ? l.filter(x => openSkills(b, x).length) : [lockAim(b, l, rnd)], locked = {};
    to.forEach(x => { const can = openSkills(b, x); locked[x.id] = t.all ? [can[Math.floor(rnd() * can.length)]] : can; });
    const fresh = { name, who: to.map(x => x.id), locked, left: t.turns };
    b.effects = [...b.effects, fresh];
    say(b, `${u.name} uses ${name}. ${to.map(x => `${x.name} cannot use ${locked[x.id].join(' or ')}`).join(', ')} for ${t.turns} turns.`);
    return [...to.map(x => ({ id: x.id, text: 'Locked', tone: 'cost' })), ...endTurn(g, u, t.charge, fresh)];
  }
  if (t.swallows) {
    const x = bossAim(b, u, l, rnd);
    x.away = true; x.guard = x.cover = false; x.streak = 0;
    u.holds = { id: x.id, until: Math.max(0, u.hp - roundUp(u.maxHp * t.swallows)) };
    say(b, `${u.name} uses ${name} and swallows ${x.name}.`);
  } else if (!t.power) say(b, `${u.name} ${t.says}`);
  else {
    const far = l.filter(x => x.row === t.from), from = far.length ? far : l;
    const lanes = t.target === 'lanes' && u.blade, aimed = lanes || t.target === 'enemies' ? null : t.smashes ? wardOf(b) : t.seizes ? wanted(b, u) : t.weakest ? weakest(l) : bossAim(b, u, from, rnd), taker = aimed && takerOf(b, aimed);
    const free = t.spares ? l.filter(x => x.guard) : [];
    const hits = aimed ? [[taker, damage(u, aimed, name, b, taker, roll(rnd))]] : l.filter(x => !free.includes(x) && (!lanes || lanes.includes(x.lane)) && (!t.noted || u.quota?.includes(x.id))).map(x => [x, damage(u, x, name, b, x, roll(rnd))]);
    const before = taker?.hp;
    const dragged = t.before && far.length && taker === aimed ? ` ${hits[0][0].name} is dragged to the front row.` : '';
    if (dragged) hits[0][0].row = otherRow(t.from);
    const parts = hits.map(([x, d]) => split(b, u, x, d, t.kind)), falls = hits.map(([x], i) => strikeBack(g, u, x, parts[i], shows)).join('');
    say(b, `${u.name} uses ${name}${aimed ? ` on ${aimed.name}${coveredBy(aimed, taker)}` : ''}${parts.length ? `: ${parts.map(p => p[0]).join(', ')} damage` : lanes ? '. It hits no one' : t.noted ? '. Nobody was written down' : ''}.${dragged}${falls}${free.length ? ` ${parts.length ? free.map(x => x.name).join(' and ') : 'Everyone'} ${free.length > 1 && parts.length ? 'go' : 'goes'} free.` : ''}${t.clears && b.collab ? ' The collaboration is wiped out.' : ''}${t.wipes ? ' Every effect on the party ends.' : ''}`);
    if (t.noted) u.quota = null;
    const drunk = t.drinks && u.hp > 0 ? t.drinks * (before - taker.hp) : 0;
    if (drunk && u.hp < u.maxHp) { const x = heal(u, drunk); shows.push(x); say(b, `${u.name} regains ${x.text.slice(1)} HP.`); }
    if (t.seizes) {
      u.list = u.list.slice(u.list.indexOf(aimed.id) + 1);
      if (taker.hp > 0) { taker.wait += waitFor(taker, t.delays, b); shows.push({ id: taker.id, text: 'Delayed', tone: 'cost' }); say(b, `${taker.name} is held, and has to wait longer for the next turn.`); }
    }
    free.forEach(x => shows.push({ id: x.id, text: 'Free', tone: 'heal' }));
    if (lanes) {
      u.blade = null;
      const cut = roundUp(u.maxHp * (phaseOf(u).cuts || 0));
      if (cut && alive(b, 'party').length) { shows.push({ id: u.id, text: '-' + cut, tone: 'hurt' }); say(b, `The blade takes ${cut} HP from ${u.name} too.` + hurt(g, u, cut)); }
    }
    if (t.clears) b.collab = null;
    if (t.wipes) withSpeed(b, () => b.effects = b.effects.filter(e => !e.who.some(id => unit(b, id)?.side === 'party')));
    if (t.drains) hits.forEach(([x]) => { const mp = x.hp > 0 ? Math.min(roundUp(x.maxMp * t.drains), x.mp) : 0; if (mp) { x.mp -= mp; shows.push({ id: x.id, text: `-${mp} MP`, tone: 'mp' }); } });
  }
  return [...shows, ...endTurn(g, u, t.charge)];
}
function enemyAct(g, rnd = Math.random) {
  const b = g.battle, was = pictured(b), u = unit(b, b.now);
  return masked(b, was, foeAct(g, rnd), was.ids.includes(b.now) || !!u.print);
}
function foeAct(g, rnd) {
  const b = g.battle, u = unit(b, b.now), l = alive(b, 'party'), shows = payToll(g, u, rnd);
  if (!u.hp) return [...shows, ...endTurn(g, u, CHARGE.normal)];
  if (shows.length) { shows.push(...newPhases(g)); scatter(b); }
  homeward(b, u);
  if (ENEMIES[u.type].endless) return [...shows, ...donAct(g, u, rnd)];
  if (bossNext(u)) return [...shows, ...bossAct(g, u, rnd)];
  return [...shows, ...act(g, pick(ENEMIES[u.type].uses, rnd), foeAim(b, u, l, rnd).id, rnd)];
}

const carryOut = g => g.battle.units.forEach(u => { const c = u.side === 'party' && g.chars.find(c => c.name === u.name); if (c) { c.hp = u.hp; c.mp = u.mp; } });

function win(g, rnd = Math.random) {
  const b = g.battle, foes = b.units.filter(u => u.side === 'enemy'), xp = xpOf(b.index), found = {}, { entry } = g, king = foes.find(u => ENEMIES[u.type].parting);
  if (king) b.speech = { id: king.id, text: ENEMIES[king.type].parting, n: (b.speech?.n || 0) + 1 };
  carryOut(g);
  if (g.rush) return rushWon(g);
  const mini = isMini(b.index);
  if (!isBoss(b.index) && !mini) foes.forEach(() => {
    for (const k in ITEMS) if (rnd() < ITEMS[k].drop && g.items[k] < MAX_ITEMS) { g.items[k]++; found[k] = (found[k] || 0) + 1; }
  });
  const add = k => { if (k && g.items[k] < MAX_ITEMS) { g.items[k]++; found[k] = (found[k] || 0) + 1; } };
  const back = b.taken || {};
  for (const k in back) g.items[k] = Math.min(MAX_ITEMS, g.items[k] + back[k]);
  if (mini) ['Glucose', 'Battery'].forEach(add);
  else if (isBoss(b.index)) Object.keys(ITEMS).forEach(add);
  else if (isBoss(b.index + 1) && !Object.keys(found).length) add(Object.keys(ITEMS).find(k => g.items[k] < MAX_ITEMS));
  const rushed = rushOpen(g), met = anySolo(g), top = g.chars.every(c => c.lvl >= MAX_LEVEL);
  let up = false;
  g.chars.forEach(c => {
    if (gainXp(c, xp)) up = true;
  });
  const rested = isBoss(b.index) && !g.test;
  if (rested) g.chars.forEach(c => { c.hp = Math.min(fullHp(c), c.hp + roundUp(fullHp(c) * REST.hp)); c.mp = Math.min(fullMp(c), c.mp + roundUp(fullMp(c) * REST.mp)); });
  const w = worldOf(b.index), times = timesOf(g, b.index), tokens = g.test ? 0 : tokensOf(b.index) * times, shut = w >= 0 && !shopOpen(g, w);
  if (tokens) g.tokens += tokens;
  if (mini && !g.test) g.minis[w] = true;
  const before = w >= 0 && worldOpen(g, w + 1);
  if (w < 0) g.cleared = Math.max(g.cleared, b.index + 1); else g.worlds[w] = Math.max(g.worlds[w], b.index - WORLDS[w].first + 1);
  const gift = g.test ? [] : bossGift(g), joined = recruit(g);
  const opens = w >= 0 && isBoss(b.index) && !before && worldOpen(g, w + 1) ? WORLDS[w + 1].name : '';
  g.news = { type: 'win', gift, joined, opens, rush: !rushed && rushOpen(g), alone: !met && anySolo(g), index: b.index, xp: top ? 0 : xp, tokens, found, up, rested, times, back, shop: shut && shopOpen(g, w) };
  g.battle = g.entry = null; g.screen = 'camp';
  if (g.test) Object.assign(g, JSON.parse(entry));
  giveRoles(g);
}
function flee(g) {
  const { index } = g.battle, { entry } = g;
  if (g.rush) return rushOver(g, 'flee');
  carryOut(g);
  const loot = inDen(g.battle) ? g.battle.loot : 0;
  if (inDen(g.battle)) { g.tokens += loot; if (g.battle.blows) g.known[DEN.boss] = true; }
  else team(g).forEach(c => { if (c.hp > 0) c.hp = Math.max(1, c.hp - roundUp(fullHp(c) * fleeCost())); });
  g.news = { type: 'flee', index, loot, den: inDen(g.battle) };
  g.battle = g.entry = null; g.screen = 'camp';
  if (g.test) Object.assign(g, JSON.parse(entry));
  giveRoles(g);
}
const rushOpen = g => WORLDS.every((w, i) => g.worlds[i] >= w.stages.length);
const soloOpen = (g, k) => WORLDS[k] ? g.worlds[k] >= WORLDS[k].stages.length : rushOpen(g);
const anySolo = g => WORLDS.some((_, k) => soloOpen(g, k));
function rushGame(real, last) {
  const g = newGame(), own = JSON.parse(JSON.stringify(real.chars));
  Object.assign(g, { tokens: 0, worlds: [...real.worlds], known: { ...real.known }, units: { ...real.units }, last: { ...real.last }, gear: { ...real.gear }, skills: { ...real.skills }, gold: { ...real.gold }, items: { ...RUSH.items }, chars: own, rush: { step: 0, on: false, due: false, solo: null, owed: null, own: true } });
  own.forEach(c => { c.lvl = RUSH.lvl; c.xp = 0; unspent(c, RUSH.lvl); });
  if (last?.rush?.own) {
    const old = own.map(c => last.chars.find(x => x.name === c.name));
    const same = team(last).every(c => own.some(x => x.name === c.name));
    own.forEach((c, i) => { const o = old[i]; Object.assign(c, o ? { row: o.row, ...same && { lane: o.lane, out: o.out }, a: { ...o.a }, pts: o.pts, spent: { ...o.spent } } : same && { out: true }, { gear: [], skills: [] }); if (!c.out) delete c.out; else delete c.lane; });
    for (const of of ['gear', 'skills']) own.forEach((c, i) => c[of] = (old[i]?.[of] || []).map(id => id && g[of][id] && spare(g, id, of) > 0 ? id : null));
    own.forEach(fitSkills);
    if (last.last) g.last = { ...g.last, ...last.last };
  }
  own.forEach(c => { c.hp = fullHp(c); c.mp = fullMp(c); });
  return g;
}
const rushNext = g => RUSH.first + (g.rush.solo ?? g.rush.step);
function startRush(g) { g.rush.on = true; g.rush.due = false; startBattle(g, rushNext(g)); }
function startSolo(g, k) { if (!soloOpen(g, k)) return false; g.rush.solo = k; startRush(g); return true; }
const soloPay = k => roundUp(tokensOf(RUSH.first + k) * RUSH.solo);
function rushWon(g) {
  const { index } = g.battle, { solo } = g.rush, alone = solo !== null && solo !== undefined, tokens = alone ? soloPay(solo) : tokensOf(index), o = g.rush.owed ||= { tokens: 0, best: 0 };
  o.tokens += tokens;
  if (!alone) o.best = Math.max(o.best, ++g.rush.step);
  const all = !alone && g.rush.step === RUSH.size;
  g.rush.due = !all && !alone; if (all || alone) g.rush.on = false;
  const four = all ? team(g).map(c => c.name) : [], fresh = four.filter(n => !g.gold?.[n]);
  if (all) o.gold = four;
  g.news = { type: 'win', index, tokens, all, alone, fresh, step: g.rush.step };
  g.battle = g.entry = null; g.screen = 'camp';
}
function rushOver(g, type) {
  g.news = { type, index: g.battle.index, step: g.rush.step, alone: g.rush.solo !== null && g.rush.solo !== undefined };
  g.rush.on = false; g.battle = g.entry = null; g.screen = 'camp';
}
const RESTS = {
  heal: { name: 'Heal', about: `${RUSH.rest * 100}% of max HP to everyone standing`, may: c => c.hp > 0 && c.hp < fullHp(c), give: c => c.hp = Math.min(fullHp(c), c.hp + roundUp(fullHp(c) * RUSH.rest)) },
  mp: { name: 'Recharge', about: `${RUSH.rest * 100}% of max MP to everyone standing`, may: c => c.hp > 0 && c.mp < fullMp(c), give: c => c.mp = Math.min(fullMp(c), c.mp + roundUp(fullMp(c) * RUSH.rest)) },
  revive: { name: 'Revive', about: `Everyone who has fallen, with ${RUSH.rest * 100}% HP`, may: c => c.hp <= 0, give: c => c.hp = roundUp(fullHp(c) * RUSH.rest) }
};
const canRest = (g, k) => g.rush.due && team(g).some(RESTS[k].may);
function rest(g, k) {
  if (!canRest(g, k)) return false;
  team(g).filter(RESTS[k].may).forEach(RESTS[k].give);
  g.rush.due = false;
  return true;
}
function settle(real, g) {
  const o = g.rush.owed; if (!o) return false;
  Object.assign(real.known, g.known); Object.assign(real.units, g.units);
  real.tokens += o.tokens; real.rushBest = Math.max(real.rushBest || 0, o.best);
  for (const n of o.gold || []) { (real.gold ??= {})[n] = true; (g.gold ??= {})[n] = true; }
  g.rush.owed = null;
  const first = o.best >= RUSH.size && !real.gear[RUSH.prize];
  if (first) real.gear[RUSH.prize] = g.gear[RUSH.prize] = 1;
  return first;
}
function retry(g) {
  const i = g.battle.index;
  Object.assign(g, JSON.parse(g.entry));
  startBattle(g, i);
}
function denOver(g) {
  const { index, loot } = g.battle;
  Object.assign(g, JSON.parse(g.entry), { battle: null, entry: null, screen: 'camp', news: { type: 'lost', index, loot, den: true } });
  giveRoles(g);
}
function rescale(s) {
  const up = l => l.forEach(c => c.hp *= SCALE);
  up(s.chars);
  if (s.entry) { const e = JSON.parse(s.entry); up(e.chars); s.entry = JSON.stringify(e); }
  if (s.battle) {
    s.battle.units.forEach(u => { u.maxHp = u.type ? makeEnemy(u.type, u.lvl).maxHp : maxHp(u.lvl); u.hp = Math.min(u.maxHp, u.hp * SCALE); });
    s.battle.effects?.forEach(e => { if (UNITS[e.name]?.dose) e.value *= SCALE; });
    s.battle.log = [];
  }
  s.scale = SCALE;
}
const RENAMED = { 'The Warden': 'Alhazen’s Warden' };
function rename(x) {
  if (typeof x === 'string') return Object.entries(RENAMED).reduce((t, [a, b]) => t.replaceAll(a, b), x);
  if (x && typeof x === 'object') for (const k of Object.keys(x)) { const n = RENAMED[k] || k, v = rename(x[k]); if (n !== k) delete x[k]; x[n] = v; }
  return x;
}
function giveRoles(s) {
  if (s.roles || s.battle || s.rush) return;
  s.chars.forEach(c => unspent(c, c.lvl)); s.roles = true;
}
function upgrade(s) {
  if (!s?.chars) return s;
  rename(s);
  if (s.scale !== SCALE) rescale(s);
  s.worlds = WORLDS.map((_, i) => s.worlds?.[i] || 0);
  s.tokens ??= s.test ? 0 : WORLDS.reduce((n, w, i) => n + w.stages.slice(0, s.worlds[i]).reduce((m, _, k) => m + tokensOf(w.first + k), 0), 0);
  const lanes = l => l.forEach((u, i) => u.lane ??= i);
  const names = l => l.forEach((u, i) => { const p = PARTY.find(p => p.name === u.name) || PARTY[i]; Object.assign(u, { name: p.name, best: p.best }); });
  const party = s.battle?.units.filter(u => u.side === 'party') || [], old = party.map(u => u.name);
  const chars = l => {
    names(l); lanes(l.filter(c => !c.out)); l.forEach(c => { c.gear ??= []; c.skills ??= []; });
    if (!s.pauliRear) l.forEach(c => { if (c.name === 'Pauli' && c.out) c.row = 'back'; });
    PARTY.filter(p => joinsNow(s, p) && !l.some(c => c.name === p.name)).forEach(p => {
      const c = lateChar(p, l[0]);
      c.hp = s.test ? roundUp(maxHp(c.lvl) * TEST_HP) : maxHp(c.lvl);
      l.push(c);
    });
    const left = { ...s.skills };
    [...l.filter(c => !c.out), ...l.filter(c => c.out)].forEach(c => c.skills = c.skills.map(n => left[n]-- > 0 ? n : null));
  };
  s.given ??= Object.keys(ABILITIES).filter(n => s.test || !['Integral', 'Chain rule', 'Angular momentum', 'Resonance'].includes(n));
  s.skills ??= {};
  for (const n in ABILITIES) s.skills[n] ??= +(!!s.test || s.given.includes(n));
  chars(s.chars);
  s.gear ??= {};
  for (const id in GEAR) s.gear[id] ??= GEAR[id].start || 0;
  if (!s.test && !s.rush) bossGift(s);
  if (!s.sold) { const n = Object.fromEntries(Object.keys(GEAR).map(id => [id, boughtOf(s, 'gear', id)])); s.sold = WORLDS.map((w, i) => shopOpen(s, i) ? w.sells.filter(id => n[id]-- > 0) : []); }
  s.sold = WORLDS.map((_, i) => s.sold[i] || []);
  s.minis = WORLDS.map((_, i) => !!s.minis?.[i]);
  WORLDS.forEach((w, i) => s.sold[i].filter(id => !w.sells.includes(id)).forEach(id => {
    s.sold[i] = s.sold[i].filter(x => x !== id);
    const own = s.sold[WORLDS.findIndex(x => x.sells.includes(id))];
    if (!own.includes(id)) own.push(id);
  }));
  if (s.battle) {
    lanes(party); lanes(s.battle.units.filter(u => u.side === 'enemy'));
    names(party);
    party.forEach((u, i) => { const c = s.chars.find(c => c.name === u.name); u.gear = [...c.gear]; u.a = fullAttrs(u.bare ? { ...c, gear: [] } : c); u.maxHp = fullHp(c); u.maxMp = fullMp(c); u.hp = Math.min(u.hp, u.maxHp); u.mp = Math.min(u.mp, u.maxMp); });
    s.battle.log = s.battle.log.map(t => old.reduce((t, n, i) => t.replaceAll(n, party[i].name), t));
  }
  const c = s.battle?.collab;
  if (c) c.from ??= c.exp.map(x => x ? c.by[0] : null);
  s.meter ??= s.test ? METER.full : 0;
  if (s.active === undefined && s.battle?.collab) s.meter = METER.full;
  s.active ??= s.meter >= METER.full;
  if (s.entry) { const e = JSON.parse(s.entry); chars(e.chars); e.meter ??= s.meter; e.active ??= e.meter >= METER.full; s.entry = JSON.stringify(e); }
  if (!s.approves && !s.rush && s.roles) {
    const free = l => l.forEach(c => c.spent = spentOf(c));
    free(s.chars); if (s.entry) { const e = JSON.parse(s.entry); free(e.chars); s.entry = JSON.stringify(e); }
  }
  s.approves = true;
  giveRoles(s);
  s.pauliRear = true;
  if (s.rush && s.battle) s.battle.index = rushNext(s);
  return s;
}
