import { progressLinkUrl } from '$test/beds/lists/progressLinkUrl.ts';

// The `list` param of the progress link under `scope`: undefined with no link, null when it carries none.
export function progressLinkList(
  scope: HTMLElement,
): string | null | undefined {
  return progressLinkUrl(scope)?.searchParams.get('list');
}
