import * as m from '#lib/features/i18n/messages.ts';

type ToEmptyViewTextParams = {
  reading:
    | Readonly<{
        isEmptiedByHide: boolean;
        pages?: Readonly<{ total: number | undefined }>;
      }>
    | undefined;
  // The page's text for its own filters, or for nothing at all.
  own: string;
};

export function toEmptyViewText({ reading, own }: ToEmptyViewTextParams): string {
  if (!reading?.isEmptiedByHide) return own;

  return (reading.pages?.total ?? 1) > 1
    ? m.text_lists_empty_filtered_page()
    : m.text_lists_empty_filtered();
}
