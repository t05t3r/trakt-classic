import type { z } from 'zod';

type ParsedOrParams<T> = {
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  value: unknown;
  fallback: T;
};

export function parsedOr<T>({ schema, value, fallback }: ParsedOrParams<T>): T {
  const parsed = schema.safeParse(value);
  return parsed.success ? parsed.data : fallback;
}
