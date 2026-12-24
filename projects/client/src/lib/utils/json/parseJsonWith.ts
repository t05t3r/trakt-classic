import type { z } from 'zod';
import { safeJsonParse } from './safeJsonParse.ts';

export function parseJsonWith<Schema extends z.ZodTypeAny>(
  value: string | Nil,
  schema: Schema,
): z.infer<Schema> | null {
  return schema.safeParse(safeJsonParse<unknown>(value, null)).data ?? null;
}
