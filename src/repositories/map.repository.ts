import { prisma } from '../prisma/client.js';

export class MapRepository {
  findAll() {
    return prisma.map.findMany({ orderBy: { name: 'asc' } });
  }

  findBySlug(slug: string) {
    return prisma.map.findUnique({ where: { slug } });
  }

  findById(id: string) {
    return prisma.map.findUnique({ where: { id } });
  }
}

export const mapRepository = new MapRepository();
