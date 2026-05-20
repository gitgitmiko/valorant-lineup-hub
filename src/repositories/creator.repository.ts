import { prisma } from '../prisma/client.js';

export interface UpsertCreatorInput {
  youtubeChannelId: string;
  name: string;
  thumbnailUrl?: string | null;
}

export class CreatorRepository {
  async upsert(input: UpsertCreatorInput) {
    return prisma.creator.upsert({
      where: { youtubeChannelId: input.youtubeChannelId },
      create: {
        youtubeChannelId: input.youtubeChannelId,
        name: input.name,
        thumbnailUrl: input.thumbnailUrl ?? null,
      },
      update: {
        name: input.name,
        thumbnailUrl: input.thumbnailUrl ?? undefined,
      },
    });
  }
}

export const creatorRepository = new CreatorRepository();
