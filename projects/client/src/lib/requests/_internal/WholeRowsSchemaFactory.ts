import { z } from 'zod';

type RowSchema<T> = z.ZodType<T, z.ZodTypeDef, unknown>;

// Drops a row its schema refuses, so one odd row never fails the page it is on.
export const WholeRowsSchemaFactory = <T>(rowSchema: RowSchema<T>) =>
  z.array(z.unknown()).transform((rows) =>
    rows.flatMap((row) => {
      const parsed = rowSchema.safeParse(row);
      return parsed.success ? [parsed.data] : [];
    })
  );
