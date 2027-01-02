<script lang="ts">
  import { resolve } from '$app/paths';
  import type { Pathname } from '$app/types';
  import * as m from '#lib/features/i18n/messages.ts';

  // The title's lists of every type, left out where those are the empty ones.
  const { allHref }: { allHref?: Pathname } = $props();
</script>

{m.text_lists_block_empty()}
{#if allHref}
  <a class="trakt-title-lists-empty" href={resolve(allHref)}>
    {m.link_text_lists_see_all()}
  </a>
{/if}

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-title-lists-empty {
    @include box-action;

    font-style: normal;
  }
</style>
