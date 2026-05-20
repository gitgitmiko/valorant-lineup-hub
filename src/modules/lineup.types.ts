import type { Difficulty, LineupType, Side, VideoStatus } from '@prisma/client';

export interface LineupFilterQuery {
  agent?: string;
  map?: string;
  lineupType?: LineupType;
  side?: Side;
  difficulty?: Difficulty;
  status?: VideoStatus;
  search?: string;
  page?: number;
  limit?: number;
  sort?: 'recent' | 'popular' | 'ingested';
}

export interface LineupVideoDto {
  id: string;
  youtubeVideoId: string;
  title: string;
  description: string | null;
  thumbnailUrl: string;
  embedUrl: string;
  watchUrl: string;
  durationSeconds: number | null;
  viewCount: number;
  likeCount: number;
  lineupType: LineupType;
  side: Side;
  difficulty: Difficulty;
  classifierScore: number | null;
  publishedAt: string | null;
  agent: { slug: string; name: string } | null;
  map: { slug: string; name: string } | null;
  creator: { name: string; thumbnailUrl: string | null } | null;
  tags: { slug: string; name: string }[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
