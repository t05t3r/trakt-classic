import type { TargetId } from '#lib/requests/models/TargetId.ts';

// A URL gives the id as text.
type TitleKeyProps = Pick<TargetId, 'type'> & { id: number | string };

// The key a title's entry has, so what names a title finds its entry.
export function toTitleKey({ type, id }: TitleKeyProps): string {
  return `${type}-${id}`;
}
