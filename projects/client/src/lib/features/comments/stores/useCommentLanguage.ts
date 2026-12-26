import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import {
  type CommentLanguage,
  CommentLanguageSchema,
} from '$lib/requests/models/CommentLanguage.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';
import { DEFAULT_COMMENT_LANGUAGE } from '../DEFAULT_COMMENT_LANGUAGE.ts';

const LANGUAGE_STORAGE_KEY = 'trakt-comment-language';

const SPEC = {
  language: { values: CommentLanguageSchema.options, fallback: null },
};

const readStoredPick = (): CommentLanguage =>
  CommentLanguageSchema.catch(DEFAULT_COMMENT_LANGUAGE)
    .parse(safeLocalStorage.getItem(LANGUAGE_STORAGE_KEY));

// The URL's language wins over the stored pick, which is read once, as the store is made.
export function useCommentLanguage(): {
  language: Observable<CommentLanguage>;
  select(language: CommentLanguage): Promise<void>;
} {
  const { values, set } = useViewParam(SPEC);
  const landed = new BehaviorSubject<void>(undefined);
  let pick = readStoredPick();

  return {
    // Read again once a replace has landed, so a pick never shows on the page its replace drops.
    language: combineLatest([values, landed]).pipe(
      map(([{ language }]) => language ?? pick),
      distinctUntilChanged(),
    ),
    select: (language) => {
      safeLocalStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      pick = language;
      return set({
        language: language === DEFAULT_COMMENT_LANGUAGE ? null : language,
      })
        .then(() => landed.next());
    },
  };
}
