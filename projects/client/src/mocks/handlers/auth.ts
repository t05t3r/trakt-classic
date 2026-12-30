import { http } from 'msw';

import { answerOAuthToken } from '$mocks/data/auth/answerOAuthToken.ts';
import { OAUTH_REVOKE_URL } from '$mocks/data/auth/OAUTH_REVOKE_URL.ts';
import { OAUTH_TOKEN_URL } from '$mocks/data/auth/OAUTH_TOKEN_URL.ts';
import { noContent } from '$mocks/noContent.ts';

export const auth = [
  http.post(OAUTH_TOKEN_URL, answerOAuthToken),
  http.post(OAUTH_REVOKE_URL, noContent),
];
