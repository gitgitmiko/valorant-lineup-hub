import type { Prisma } from '@prisma/client';
import type { LineupFilterQuery } from '../modules/lineup.types.js';
import { prisma } from '../prisma/client.js';

const lineupInclude = {
  agent: { select: { slug: true, name: true } },
  map: { select: { slug: true, name: true } },
  creator: { select: { name: true, thumbnailUrl: true } },
  tags: { include: { tag: { select: { slug: true, name: true } } } },
} satisfies Prisma.LineupVideoInclude;

export interface UpsertLineupInput {
  youtubeVideoId: string;
  title: string;
  description?: string | null;
  thumbnailUrl: string;
  embedUrl: string;
  watchUrl: string;
  durationSeconds?: number | null;
  viewCount: number;
  likeCount: number;
  lineupType: Prisma.LineupVideoCreateInput['lineupType'];
  side: Prisma.LineupVideoCreateInput['side'];
  difficulty: Prisma.LineupVideoCreateInput['difficulty'];
  classifierScore?: number | null;
  publishedAt?: Date | null;
  agentId?: string | null;
  mapId?: string | null;
  creatorId?: string | null;
  tagIds?: string[];
}

export class LineupVideoRepository {
  private buildWhere(filter: LineupFilterQuery): Prisma.LineupVideoWhereInput {
    const where: Prisma.LineupVideoWhereInput = {
      status: filter.status ?? 'APPROVED',
    };

    if (filter.agent) {
      where.agent = { slug: filter.agent };
    }
    if (filter.map) {
      where.map = { slug: filter.map };
    }
    if (filter.lineupType) where.lineupType = filter.lineupType;
    if (filter.side) where.side = filter.side;
    if (filter.difficulty) where.difficulty = filter.difficulty;

    if (filter.search) {
      where.OR = [
        { title: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  private buildOrderBy(sort?: LineupFilterQuery['sort']): Prisma.LineupVideoOrderByWithRelationInput {
    switch (sort) {
      case 'popular':
        return { viewCount: 'desc' };
      case 'ingested':
        return { ingestedAt: 'desc' };
      case 'recent':
      default:
        return { publishedAt: 'desc' };
    }
  }

  async findMany(filter: LineupFilterQuery) {
    const page = Math.max(1, filter.page ?? 1);
    const limit = Math.min(50, Math.max(1, filter.limit ?? 20));
    const skip = (page - 1) * limit;
    const where = this.buildWhere(filter);

    const [items, total] = await Promise.all([
      prisma.lineupVideo.findMany({
        where,
        include: lineupInclude,
        orderBy: this.buildOrderBy(filter.sort),
        skip,
        take: limit,
      }),
      prisma.lineupVideo.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async findById(id: string) {
    return prisma.lineupVideo.findUnique({
      where: { id },
      include: lineupInclude,
    });
  }

  async findByYoutubeId(youtubeVideoId: string) {
    return prisma.lineupVideo.findUnique({
      where: { youtubeVideoId },
      include: lineupInclude,
    });
  }

  async upsert(input: UpsertLineupInput) {
    const { tagIds, ...data } = input;

    const video = await prisma.lineupVideo.upsert({
      where: { youtubeVideoId: input.youtubeVideoId },
      create: data,
      update: {
        title: data.title,
        description: data.description,
        thumbnailUrl: data.thumbnailUrl,
        viewCount: data.viewCount,
        likeCount: data.likeCount,
        lineupType: data.lineupType,
        side: data.side,
        difficulty: data.difficulty,
        classifierScore: data.classifierScore,
        agentId: data.agentId,
        mapId: data.mapId,
        creatorId: data.creatorId,
        publishedAt: data.publishedAt,
        durationSeconds: data.durationSeconds,
      },
      include: lineupInclude,
    });

    if (tagIds && tagIds.length > 0) {
      await prisma.lineupVideoTag.deleteMany({ where: { lineupVideoId: video.id } });
      await prisma.lineupVideoTag.createMany({
        data: tagIds.map((tagId) => ({ lineupVideoId: video.id, tagId })),
        skipDuplicates: true,
      });
    }

    return prisma.lineupVideo.findUnique({
      where: { id: video.id },
      include: lineupInclude,
    });
  }

  async findRelated(lineupVideoId: string, agentId: string | null, mapId: string | null, limit = 6) {
    return prisma.lineupVideo.findMany({
      where: {
        id: { not: lineupVideoId },
        status: 'APPROVED',
        OR: [
          ...(agentId ? [{ agentId }] : []),
          ...(mapId ? [{ mapId }] : []),
        ],
      },
      include: lineupInclude,
      orderBy: { viewCount: 'desc' },
      take: limit,
    });
  }
}

export const lineupVideoRepository = new LineupVideoRepository();
