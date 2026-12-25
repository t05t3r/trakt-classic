import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { WholeRowsSchemaFactory } from './WholeRowsSchemaFactory.ts';

const TitlesSchema = WholeRowsSchemaFactory(z.object({ title: z.string() }));

describe('WholeRowsSchemaFactory', () => {
  it('should drop the rows its schema refuses and keep the rest in order', () => {
    expect(
      TitlesSchema.parse([
        { title: 'Severance' },
        { title: 481 },
        null,
        { title: 'Silo' },
      ]),
    ).toEqual([{ title: 'Severance' }, { title: 'Silo' }]);
  });

  it('should refuse a body that is no list', () => {
    expect(TitlesSchema.safeParse({ title: 'Severance' }).success).toBe(false);
  });
});
