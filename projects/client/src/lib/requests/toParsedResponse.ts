import type { ZodType, ZodTypeDef } from 'zod';

type ToParsedResponseParams<T> = {
  response: Response;
  schema: ZodType<T, ZodTypeDef, unknown>;
};

export async function toParsedResponse<T>(
  { response, schema }: ToParsedResponseParams<T>,
) {
  const { ok, status, headers } = response;
  if (!ok || status === 204) return { body: undefined, status, headers };

  return { body: schema.parse(await response.json()), status: 200, headers };
}
