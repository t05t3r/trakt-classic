import { http, HttpResponse } from 'msw';

import { answerOAuthToken } from '$mocks/data/auth/answerOAuthToken.ts';
import { OAUTH_REVOKE_URL } from '$mocks/data/auth/OAUTH_REVOKE_URL.ts';
import { OAUTH_TOKEN_URL } from '$mocks/data/auth/OAUTH_TOKEN_URL.ts';

export const auth = [
  http.post(OAUTH_TOKEN_URL, answerOAuthToken),
  http.post(
    OAUTH_REVOKE_URL,
    () => new HttpResponse(null, { status: 204 }),
  ),
];
