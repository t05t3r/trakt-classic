import { noContent } from '$test/beds/request/noContent.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { toParsedResponse } from './toParsedResponse.ts';

const TitlesSchema = z.array(z.string());

describe('util: toParsedResponse', () => {
  it('should read an ok response as its parsed body with a 200', async () => {
    const response = HttpResponse.json(['Severance']);

    expect(await toParsedResponse({ response, schema: TitlesSchema }))
      .toEqual({
        body: ['Severance'],
        status: 200,
        headers: response.headers,
      });
  });

  it('should fail an ok response whose body the schema refuses', async () => {
    const response = HttpResponse.json([481]);

    await expect(toParsedResponse({ response, schema: TitlesSchema }))
      .rejects.toBeInstanceOf(z.ZodError);
  });

  it('should read a failed response as no body, with its status', async () => {
    const response = rateLimited(5)();

    expect(await toParsedResponse({ response, schema: TitlesSchema }))
      .toStrictEqual({
        body: undefined,
        status: 429,
        headers: response.headers,
      });
  });

  it('should read a 204 as no body, with its status', async () => {
    const response = noContent();

    expect(await toParsedResponse({ response, schema: TitlesSchema }))
      .toStrictEqual({
        body: undefined,
        status: 204,
        headers: response.headers,
      });
  });
});
