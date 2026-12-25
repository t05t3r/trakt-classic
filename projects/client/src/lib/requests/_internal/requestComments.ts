import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { toParsedResponse } from '$lib/requests/toParsedResponse.ts';
import { buildParamString } from '$lib/utils/url/buildParamString.ts';
import type { ZodType, ZodTypeDef } from 'zod';

type RequestCommentsParams<T> = Pick<ApiParams, 'fetch'> & {
  path: string;
  search?: Parameters<typeof buildParamString>[0];
  schema: ZodType<T, ZodTypeDef, unknown>;
};

// The SDK's comment routes don't take `extended=reactions`, though the API answers it.
export async function requestComments<T>(
  { fetch, path, search, schema }: RequestCommentsParams<T>,
) {
  const params = buildParamString({ extended: 'images,reactions', ...search });
  const response = await rawApiFetch({ fetch, path: `${path}${params}` });

  return toParsedResponse({ response, schema });
}
