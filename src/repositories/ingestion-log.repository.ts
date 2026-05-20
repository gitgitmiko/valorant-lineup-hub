import { prisma } from '../prisma/client.js';

export class IngestionLogRepository {
  create(keyword: string) {
    return prisma.ingestionLog.create({ data: { keyword } });
  }

  complete(id: string, videosFound: number, videosSaved: number, errorMessage?: string) {
    return prisma.ingestionLog.update({
      where: { id },
      data: {
        videosFound,
        videosSaved,
        errorMessage: errorMessage ?? null,
        completedAt: new Date(),
      },
    });
  }
}

export const ingestionLogRepository = new IngestionLogRepository();
