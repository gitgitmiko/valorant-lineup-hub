import type { FastifyInstance } from 'fastify';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async () => ({
    status: 'ok',
    service: 'valorant-lineup-hub-api',
    timestamp: new Date().toISOString(),
  }));
}
