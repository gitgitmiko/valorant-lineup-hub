import type { Difficulty, LineupType, Side } from '@prisma/client';
import {
  AGENT_KEYWORDS,
  DIFFICULTY_PATTERNS,
  LINEUP_TYPE_PATTERNS,
  MAP_KEYWORDS,
  SIDE_PATTERNS,
  type ClassificationResult,
} from './classifier.rules.js';

export class ClassifierService {
  classify(title: string, description: string): ClassificationResult {
    const text = `${title} ${description}`.toLowerCase();

    const agentSlug = this.detectAgent(text);
    const mapSlug = this.detectMap(text);
    const lineupType = this.detectLineupType(text);
    const side = this.detectSide(text);
    const difficulty = this.detectDifficulty(text);
    const tagSlugs = this.buildTags(text, agentSlug, mapSlug, lineupType);
    const confidence = this.computeConfidence({ agentSlug, mapSlug, lineupType, text });

    return {
      agentSlug,
      mapSlug,
      lineupType,
      side,
      difficulty,
      tagSlugs,
      confidence,
    };
  }

  private detectAgent(text: string): string | null {
    let best: { slug: string; score: number } | null = null;

    for (const [slug, keywords] of Object.entries(AGENT_KEYWORDS)) {
      let score = 0;
      for (const kw of keywords) {
        if (text.includes(kw)) score += kw.length > 4 ? 2 : 1;
      }
      if (score > 0 && (!best || score > best.score)) {
        best = { slug, score };
      }
    }
    return best?.slug ?? null;
  }

  private detectMap(text: string): string | null {
    let best: { slug: string; score: number } | null = null;

    for (const [slug, keywords] of Object.entries(MAP_KEYWORDS)) {
      let score = 0;
      for (const kw of keywords) {
        if (text.includes(kw)) score += 1;
      }
      if (score > 0 && (!best || score > best.score)) {
        best = { slug, score };
      }
    }
    return best?.slug ?? null;
  }

  private detectLineupType(text: string): LineupType {
    for (const { type, patterns } of LINEUP_TYPE_PATTERNS) {
      if (patterns.some((p) => p.test(text))) return type;
    }
    if (/\blineup\b/i.test(text)) return 'OTHER';
    return 'OTHER';
  }

  private detectSide(text: string): Side {
    for (const { side, patterns } of SIDE_PATTERNS) {
      if (patterns.some((p) => p.test(text))) return side;
    }
    return 'UNKNOWN';
  }

  private detectDifficulty(text: string): Difficulty {
    for (const { difficulty, patterns } of DIFFICULTY_PATTERNS) {
      if (patterns.some((p) => p.test(text))) return difficulty;
    }
    return 'UNKNOWN';
  }

  private buildTags(
    text: string,
    agentSlug: string | null,
    mapSlug: string | null,
    lineupType: LineupType,
  ): string[] {
    const tags = new Set<string>();
    if (agentSlug) tags.add(agentSlug);
    if (mapSlug) tags.add(mapSlug);
    tags.add(lineupType.toLowerCase().replace(/_/g, '-'));
    if (/\bpost[- ]?plant\b/i.test(text)) tags.add('post-plant');
    if (/\bretake\b/i.test(text)) tags.add('retake');
    if (/\bone[- ]?way\b/i.test(text)) tags.add('one-way');
    return [...tags];
  }

  private computeConfidence(input: {
    agentSlug: string | null;
    mapSlug: string | null;
    lineupType: LineupType;
    text: string;
  }): number {
    let score = 0;
    if (input.agentSlug) score += 0.35;
    if (input.mapSlug) score += 0.35;
    if (input.lineupType !== 'OTHER') score += 0.2;
    if (/\bvalorant\b/i.test(input.text)) score += 0.1;
    return Math.min(1, score);
  }
}

export const classifierService = new ClassifierService();
