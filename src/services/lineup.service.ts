import type { LineupFilterQuery, PaginatedResponse, LineupVideoDto } from '../modules/lineup.types.js';
import { lineupVideoRepository } from '../repositories/lineup.repository.js';
import { toLineupDto, toPaginatedLineups } from './lineup.mapper.js';

export class LineupService {
  async list(filter: LineupFilterQuery): Promise<PaginatedResponse<LineupVideoDto>> {
    const result = await lineupVideoRepository.findMany(filter);
    return toPaginatedLineups(result.items, {
      page: result.page,
      limit: result.limit,
      total: result.total,
    });
  }

  async getById(id: string): Promise<LineupVideoDto | null> {
    const video = await lineupVideoRepository.findById(id);
    return video ? toLineupDto(video) : null;
  }

  async getRelated(id: string): Promise<LineupVideoDto[]> {
    const video = await lineupVideoRepository.findById(id);
    if (!video) return [];
    const related = await lineupVideoRepository.findRelated(
      id,
      video.agentId,
      video.mapId,
    );
    return related.map(toLineupDto);
  }
}

export const lineupService = new LineupService();
