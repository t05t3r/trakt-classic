import type { ZodType, ZodTypeDef } from 'zod';

type ToParsedResponseParams<T> = {
  response: Response;
  schema: ZodType<T, ZodTypeDef, unknown>;
};

export async function toParsedResponse<T>(
  { response, schema }: ToParsedResponseParams<T>,
) {
  if (!response.ok) return { body: undefined, status: response.status };

  return { body: schema.parse(await response.json()), status: 200 };
}
