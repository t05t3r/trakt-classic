import * as m from '$lib/features/i18n/messages.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';

export const TITLE_LISTS_TYPE_LABELS: Readonly<
  Record<TitleListsType, () => string>
> = {
  all: m.button_text_type_all,
  official: m.text_lists_view_official,
  personal: m.text_lists_view_personal,
  me: m.text_lists_view_mine,
};
