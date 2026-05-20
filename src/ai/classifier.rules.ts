import type { Difficulty, LineupType, Side } from '@prisma/client';

export interface ClassificationResult {
  agentSlug: string | null;
  mapSlug: string | null;
  lineupType: LineupType;
  side: Side;
  difficulty: Difficulty;
  tagSlugs: string[];
  confidence: number;
}

export const AGENT_KEYWORDS: Record<string, string[]> = {
  sova: ['sova', 'owl drone', 'recon bolt', 'shock dart'],
  viper: ['viper', 'snake bite', 'viper wall'],
  omen: ['omen', 'dark cover', 'one way', 'from the shadows'],
  brimstone: ['brimstone', 'brim', 'molly', 'sky smoke'],
  jett: ['jett', 'cloudburst', 'updraft'],
  sage: ['sage', 'slow orb', 'barrier'],
  cypher: ['cypher', 'cyber cage', 'trapwire'],
  killjoy: ['killjoy', 'alarmbot', 'nanoswarm', 'turret'],
  kayo: ['kayo', 'k/o', 'flash', 'zero/point'],
  raze: ['raze', 'boom bot', 'paint shells'],
  breach: ['breach', 'aftershock', 'flashpoint'],
  skye: ['skye', 'guiding light', 'trailblazer'],
  harbor: ['harbor', 'cascade', 'high tide'],
  fade: ['fade', 'haunt', 'prowler'],
  gekko: ['gekko', 'mosh pit', 'dizzy'],
  deadlock: ['deadlock', 'barrier mesh', 'sonic sensor'],
  iso: ['iso', 'double tap', 'contingency'],
  clove: ['clove', 'meddle', 'ruse'],
  neon: ['neon', 'relay bolt', 'fast lane'],
  yoru: ['yoru', 'fakeout', 'gatecrash'],
  astra: ['astra', 'cosmic divide', 'nebula'],
  chamber: ['chamber', 'trademark', 'rendezvous'],
  phoenix: ['phoenix', 'hot hands', 'curveball'],
  reyna: ['reyna', 'leer', 'dismiss'],
  veto: ['veto'],
};

export const MAP_KEYWORDS: Record<string, string[]> = {
  ascent: ['ascent', 'a site', 'b site', 'heaven', 'market'],
  bind: ['bind', 'b long', 'hookah', 'showers'],
  haven: ['haven', 'c site', 'garage', 'a long'],
  split: ['split', 'ropes', 'vents', 'mid'],
  icebox: ['icebox', 'tube', 'yellow', 'snowman'],
  breeze: ['breeze', 'pyramids', 'arc'],
  fracture: ['fracture', 'dish', 'rope'],
  pearl: ['pearl', 'art', 'mid'],
  lotus: ['lotus', 'waterfall', 'pillar'],
  sunset: ['sunset', 'elbow', 'tile'],
  abyss: ['abyss'],
};

export const LINEUP_TYPE_PATTERNS: { type: LineupType; patterns: RegExp[] }[] = [
  { type: 'MOLLY', patterns: [/\bmolly\b/i, /\bmolotov\b/i, /\bnanoswarm\b/i, /\bhot hands\b/i] },
  { type: 'SMOKE', patterns: [/\bsmoke\b/i, /\bone[- ]?way\b/i, /\bwall\b/i, /\bdark cover\b/i] },
  { type: 'FLASH', patterns: [/\bflash\b/i, /\bblind\b/i, /\bcurveball\b/i, /\bguiding light\b/i] },
  { type: 'RECON', patterns: [/\brecon\b/i, /\bdrone\b/i, /\bscan\b/i, /\bhaunt\b/i] },
  { type: 'ONE_WAY', patterns: [/\bone[- ]?way\b/i] },
  { type: 'WALL', patterns: [/\bwall\b/i, /\bbarrier\b/i] },
  { type: 'TRAP', patterns: [/\btrap\b/i, /\bcage\b/i, /\btrip\b/i] },
  { type: 'ULTIMATE', patterns: [/\bult\b/i, /\bultimate\b/i] },
  { type: 'CROSSHAIR', patterns: [/\bcrosshair\b/i, /\bcross hair\b/i, /\baim\b/i] },
  { type: 'STRATEGY', patterns: [/\bstrategy\b/i, /\bexecute\b/i, /\bset[- ]?up\b/i, /\btactic\b/i] },
];

export const SIDE_PATTERNS: { side: Side; patterns: RegExp[] }[] = [
  { side: 'ATTACK', patterns: [/\battack\b/i, /\battacking\b/i, /\bpost[- ]?plant\b/i, /\bretake\b/i] },
  { side: 'DEFENSE', patterns: [/\bdefense\b/i, /\bdefending\b/i, /\bhold\b/i, /\bdefault\b/i] },
];

export const DIFFICULTY_PATTERNS: { difficulty: Difficulty; patterns: RegExp[] }[] = [
  { difficulty: 'EASY', patterns: [/\beasy\b/i, /\bsimple\b/i, /\bbasic\b/i] },
  { difficulty: 'HARD', patterns: [/\bhard\b/i, /\badvanced\b/i, /\bpro\b/i, /\bpixel\b/i] },
  { difficulty: 'MEDIUM', patterns: [/\bmedium\b/i, /\bintermediate\b/i] },
];

export const SEARCH_KEYWORD_TEMPLATES: string[] = [
  '{agent} {map} lineup',
  '{agent} {map} molly',
  '{agent} {map} smoke',
  '{agent} {map} one way',
  '{agent} {map} flash',
  'valorant {agent} {map} lineup',
  '{agent} {map} post plant',
  '{agent} {map} crosshair',
];
