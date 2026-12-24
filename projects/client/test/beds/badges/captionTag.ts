import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { queryCaptionTag } from '$test/beds/badges/queryCaptionTag.ts';

export function captionTag(text: string): HTMLElement {
  return assertDefined(queryCaptionTag(text), `No caption tag reading ${text}`);
}
