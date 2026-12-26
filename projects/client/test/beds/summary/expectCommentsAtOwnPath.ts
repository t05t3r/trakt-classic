import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { screen, within } from '@testing-library/svelte';
import { http } from 'msw';
import { expect } from 'vitest';

// Stands for the title in the page's address, where its entry names the slug.
const ID = '987654';

type ExpectCommentsAtOwnPathProps = {
  slug: string;
  // The title's comments request, less the sort.
  commentsUrl: string;
  // Renders the title's page opened at this in place of its slug.
  renderPage: (id: string) => unknown;
};

export async function expectCommentsAtOwnPath(
  { slug, commentsUrl, renderPage }: ExpectCommentsAtOwnPathProps,
): Promise<void> {
  // The id answers what the slug does.
  server.use(
    http.get(
      new RegExp(`/${ID}(/|$|\\?)`),
      ({ request }) => fetch(request.url.replace(ID, slug)),
    ),
  );

  const requests = await captureRequests(async () => {
    renderPage(ID);
    const comments = await screen.findByRole('region', { name: 'Comments' });
    await within(comments).findAllByRole('article');
  }, { pathIncludes: `/${ID}/` });

  expect(requests).toContain(
    toRequestLabel('GET', `${commentsUrl.replace(slug, ID)}/likes`),
  );
}
