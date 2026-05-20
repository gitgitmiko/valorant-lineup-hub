import { prisma } from '../prisma/client.js';

export class AgentRepository {
  findAll() {
    return prisma.agent.findMany({ orderBy: { name: 'asc' } });
  }

  findBySlug(slug: string) {
    return prisma.agent.findUnique({ where: { slug } });
  }

  findById(id: string) {
    return prisma.agent.findUnique({ where: { id } });
  }
}

export const agentRepository = new AgentRepository();
