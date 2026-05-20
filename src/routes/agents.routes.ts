import type { FastifyInstance } from 'fastify';
import { agentRepository } from '../repositories/agent.repository.js';

export async function agentsRoutes(app: FastifyInstance) {
  app.get('/api/agents', async () => {
    const agents = await agentRepository.findAll();
    return { data: agents };
  });

  app.get<{ Params: { slug: string } }>('/api/agents/:slug', async (request, reply) => {
    const agent = await agentRepository.findBySlug(request.params.slug);
    if (!agent) return reply.status(404).send({ error: 'Agent not found' });
    return { data: agent };
  });
}
