import type { LineupVideoDto, PaginatedResponse } from '../modules/lineup.types.js';
import type { LineupVideoRepository } from '../repositories/lineup.repository.js';

type LineupWithRelations = NonNullable<
  Awaited<ReturnType<LineupVideoRepository['findById']>>
>;

export function toLineupDto(video: LineupWithRelations): LineupVideoDto {
  return {
    id: video.id,
    youtubeVideoId: video.youtubeVideoId,
    title: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl,
    embedUrl: video.embedUrl,
    watchUrl: video.watchUrl,
    durationSeconds: video.durationSeconds,
    viewCount: video.viewCount,
    likeCount: video.likeCount,
    lineupType: video.lineupType,
    side: video.side,
    difficulty: video.difficulty,
    classifierScore: video.classifierScore,
    publishedAt: video.publishedAt?.toISOString() ?? null,
    agent: video.agent,
    map: video.map,
    creator: video.creator,
    tags: video.tags.map((t) => t.tag),
  };
}

export function toPaginatedLineups(
  items: LineupWithRelations[],
  meta: { page: number; limit: number; total: number },
): PaginatedResponse<LineupVideoDto> {
  return {
    data: items.map(toLineupDto),
    meta: {
      page: meta.page,
      limit: meta.limit,
      total: meta.total,
      totalPages: Math.ceil(meta.total / meta.limit) || 0,
    },
  };
}
