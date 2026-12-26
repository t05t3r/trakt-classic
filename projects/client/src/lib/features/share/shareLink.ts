import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { Pathname } from '$app/types';
import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { copyToClipboard } from '$lib/utils/clipboard/copyToClipboard.ts';

export function shareLink(href: Pathname): Promise<void> {
  const { notify } = useToasts();

  return copyToClipboard(new URL(resolve(href), page.url.origin).href).then(
    () => notify(m.text_link_copied(), 'success'),
    () => notify(m.error_text_copy_link_failed()),
  );
}
