import type { FastifyInstance } from 'fastify';
import { mapRepository } from '../repositories/map.repository.js';

export async function mapsRoutes(app: FastifyInstance) {
  app.get('/api/maps', async () => {
    const maps = await mapRepository.findAll();
    return { data: maps };
  });

  app.get<{ Params: { slug: string } }>('/api/maps/:slug', async (request, reply) => {
    const map = await mapRepository.findBySlug(request.params.slug);
    if (!map) return reply.status(404).send({ error: 'Map not found' });
    return { data: map };
  });
}
