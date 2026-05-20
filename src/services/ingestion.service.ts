import { classifierService } from '../ai/classifier.service.js';
import { generateSearchKeywords } from '../ai/keyword-generator.js';
import { env } from '../config/env.js';
import { agentRepository } from '../repositories/agent.repository.js';
import { creatorRepository } from '../repositories/creator.repository.js';
import { ingestionLogRepository } from '../repositories/ingestion-log.repository.js';
import { lineupVideoRepository } from '../repositories/lineup.repository.js';
import { mapRepository } from '../repositories/map.repository.js';
import { tagRepository } from '../repositories/tag.repository.js';
import { buildEmbedUrl, buildWatchUrl } from '../utils/youtube.js';
import { youtubeService } from './youtube.service.js';

export interface IngestionSummary {
  keywordsProcessed: number;
  videosFound: number;
  videosSaved: number;
  errors: string[];
}

export class LineupIngestionService {
  async runCollector(): Promise<IngestionSummary> {
    const keywords = generateSearchKeywords(40);
    const maxResults = env.COLLECTOR_MAX_RESULTS_PER_QUERY;
    const summary: IngestionSummary = {
      keywordsProcessed: 0,
      videosFound: 0,
      videosSaved: 0,
      errors: [],
    };

    const seenVideoIds = new Set<string>();

    for (const keyword of keywords) {
      const log = await ingestionLogRepository.create(keyword);
      let found = 0;
      let saved = 0;

      try {
        const searchResults = await youtubeService.search(keyword, maxResults);
        found = searchResults.length;
        summary.videosFound += found;

        const newIds = searchResults
          .map((r) => r.videoId)
          .filter((id) => !seenVideoIds.has(id));

        for (const id of newIds) seenVideoIds.add(id);

        const detailsList = await youtubeService.getVideoDetails(newIds);

        for (const details of detailsList) {
          const savedOne = await this.ingestVideo(details);
          if (savedOne) saved++;
        }

        summary.videosSaved += saved;
        summary.keywordsProcessed++;
        await ingestionLogRepository.complete(log.id, found, saved);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        summary.errors.push(`${keyword}: ${message}`);
        await ingestionLogRepository.complete(log.id, found, saved, message);
      }

      // Small delay to respect rate limits
      await sleep(300);
    }

    return summary;
  }

  private async ingestVideo(details: {
    videoId: string;
    title: string;
    description: string;
    channelId: string;
    channelTitle: string;
    publishedAt: string;
    thumbnailUrl: string;
    viewCount: number;
    likeCount: number;
    durationSeconds: number | null;
  }): Promise<boolean> {
    const classification = classifierService.classify(details.title, details.description);

    const [agent, map, creator, tags] = await Promise.all([
      classification.agentSlug
        ? agentRepository.findBySlug(classification.agentSlug)
        : null,
      classification.mapSlug ? mapRepository.findBySlug(classification.mapSlug) : null,
      creatorRepository.upsert({
        youtubeChannelId: details.channelId,
        name: details.channelTitle,
      }),
      tagRepository.ensureTags(classification.tagSlugs),
    ]);

    await lineupVideoRepository.upsert({
      youtubeVideoId: details.videoId,
      title: details.title,
      description: details.description,
      thumbnailUrl: details.thumbnailUrl,
      embedUrl: buildEmbedUrl(details.videoId),
      watchUrl: buildWatchUrl(details.videoId),
      durationSeconds: details.durationSeconds,
      viewCount: details.viewCount,
      likeCount: details.likeCount,
      lineupType: classification.lineupType,
      side: classification.side,
      difficulty: classification.difficulty,
      classifierScore: classification.confidence,
      publishedAt: new Date(details.publishedAt),
      agentId: agent?.id ?? null,
      mapId: map?.id ?? null,
      creatorId: creator.id,
      tagIds: tags.map((t) => t.id),
    });

    return true;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const lineupIngestionService = new LineupIngestionService();
