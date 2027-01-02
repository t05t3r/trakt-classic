import { checksum } from '#lib/utils/string/checksum.ts';
import { z } from 'zod';

/*
  Keyed on the schema instance: keying on the serialized schema meant
  `toJSONSchema` + `JSON.stringify` - the expensive half - ran on every
  call and only `checksum` was ever skipped.
*/
const GLOBAL_CACHE = new WeakMap<z.ZodType, string>();

export function zodToHash(schema: z.ZodType): string {
  const cached = GLOBAL_CACHE.get(schema);

  if (cached != null) {
    return cached;
  }

  const hash = checksum(
    JSON.stringify(z.toJSONSchema(schema, { unrepresentable: 'any' })),
  );
  GLOBAL_CACHE.set(schema, hash);

  return hash;
}
