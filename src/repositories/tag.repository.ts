import { prisma } from '../prisma/client.js';

export class TagRepository {
  async ensureTags(slugs: string[]) {
    const tags = [];
    for (const slug of slugs) {
      const name = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const tag = await prisma.tag.upsert({
        where: { slug },
        create: { slug, name },
        update: {},
      });
      tags.push(tag);
    }
    return tags;
  }
}

export const tagRepository = new TagRepository();
