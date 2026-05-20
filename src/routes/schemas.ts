import { Difficulty, LineupType, Side } from '@prisma/client';
import { z } from 'zod';

export const lineupListQuerySchema = z.object({
  agent: z.string().optional(),
  map: z.string().optional(),
  lineupType: z.nativeEnum(LineupType).optional(),
  side: z.nativeEnum(Side).optional(),
  difficulty: z.nativeEnum(Difficulty).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
  sort: z.enum(['recent', 'popular', 'ingested']).optional(),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});
