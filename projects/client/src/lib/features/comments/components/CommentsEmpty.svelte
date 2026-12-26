<script lang="ts">
  import { page } from '$app/state';
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
  import { holdPressedFocus } from '$lib/utils/focus/holdPressedFocus.ts';
  import { toHrefKeepingSearch } from '$lib/utils/url/toHrefKeepingSearch.ts';
  import { toCommentLanguageLabel } from '../toCommentLanguageLabel.ts';

  const { language, fallback }: {
    language: CommentLanguage;
    // Takes the focus the pressed link drops when it leaves.
    fallback: HTMLElement | Nil;
  } = $props();

  const everyLanguageHref = $derived(
    toHrefKeepingSearch({
      url: page.url,
      path: page.url.pathname,
      params: { language: 'all', page: null },
    }),
  );
</script>

<EmptyState>
  {#if language === 'all'}
    {m.text_comments_empty()}
  {:else}
    {m.text_comments_empty_language({
      language: toCommentLanguageLabel(language),
    })}
    <a
      class="comments-empty-link"
      href={everyLanguageHref}
      data-sveltekit-replacestate
      data-sveltekit-noscroll
      data-sveltekit-keepfocus
      {@attach holdPressedFocus(() => fallback)}
    >{m.link_text_comments_all_languages()}</a>
  {/if}
</EmptyState>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .comments-empty-link {
    @include content-link-style($underlined: true);
    @include hit-area(var(--ni-24));

    position: relative;
    display: inline-block;
    font-style: normal;
  }
</style>
