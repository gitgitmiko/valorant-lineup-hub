import { SEARCH_KEYWORD_TEMPLATES } from './classifier.rules.js';

const PRIORITY_AGENT_MAP_PAIRS: [string, string][] = [
  ['sova', 'ascent'],
  ['viper', 'bind'],
  ['omen', 'split'],
  ['brimstone', 'haven'],
  ['kayo', 'icebox'],
  ['fade', 'lotus'],
  ['gekko', 'sunset'],
  ['cypher', 'bind'],
  ['killjoy', 'ascent'],
  ['sage', 'haven'],
];

export function generateSearchKeywords(limit = 50): string[] {
  const keywords = new Set<string>();

  for (const [agent, map] of PRIORITY_AGENT_MAP_PAIRS) {
    for (const template of SEARCH_KEYWORD_TEMPLATES) {
      keywords.add(
        template.replace('{agent}', agent).replace('{map}', map),
      );
      if (keywords.size >= limit) return [...keywords];
    }
  }

  // Fallback generic queries
  const extras = [
    'sova ascent lineup',
    'viper bind molly',
    'omen one way split',
    'valorant lineup guide 2025',
    'valorant post plant molly',
    'valorant one way smoke',
    'valorant crosshair settings',
  ];
  for (const q of extras) {
    keywords.add(q);
    if (keywords.size >= limit) break;
  }

  return [...keywords];
}
