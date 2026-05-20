import type { FastifyInstance } from 'fastify';
import { lineupService } from '../services/lineup.service.js';
import { idParamSchema, lineupListQuerySchema } from './schemas.js';

export async function lineupsRoutes(app: FastifyInstance) {
  app.get('/api/lineups', async (request, reply) => {
    const parsed = lineupListQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid query', details: parsed.error.flatten() });
    }
    const result = await lineupService.list(parsed.data);
    return result;
  });

  app.get<{ Params: { id: string } }>('/api/lineups/:id', async (request, reply) => {
    const parsed = idParamSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid id' });
    }
    const lineup = await lineupService.getById(parsed.data.id);
    if (!lineup) return reply.status(404).send({ error: 'Lineup not found' });
    return { data: lineup };
  });

  app.get<{ Params: { id: string } }>('/api/lineups/:id/related', async (request, reply) => {
    const parsed = idParamSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid id' });
    }
    const related = await lineupService.getRelated(parsed.data.id);
    return { data: related };
  });
}
