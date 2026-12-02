<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { useBuiltInListRows } from '$lib/features/lists/stores/useBuiltInListRows.ts';
  import { usePersonalLists } from '$lib/features/media-actions/stores/usePersonalLists.ts';
  import { toKnownFigure } from '$lib/features/query/toKnownFigure.ts';
  import ContainerPage from '$lib/sections/layout/ContainerPage.svelte';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import UserCoverPage from '$lib/sections/layout/UserCoverPage.svelte';
  import ItemCountStat from '$lib/sections/subnav/ItemCountStat.svelte';
  import SubnavToolbar from '$lib/sections/subnav/SubnavToolbar.svelte';
  import IconAlignLeft from '@tabler/icons-svelte/icons/align-left';
  import ListsIndexRows from './ListsIndexRows.svelte';

  const { slug }: { slug: string } = $props();

  const { watchlist, favorites, cover } = useBuiltInListRows();
  const { status } = usePersonalLists();
</script>

<PageTitle title={m.page_title_lists()} />

<UserCoverPage cover={$cover} coverChoice={{ selected: 'lists' }}>
  <div class="trakt-lists-index-page">
    <SubnavToolbar
      host={{ loading: $status.kind === 'loading' }}
      figures={toKnownFigure($status, (lists) => lists.length)}
    >
      {#snippet stats(count)}
        {#if count !== null}
          <ItemCountStat
            itemCount={count}
            unit="lists"
            icon={IconAlignLeft}
            size="lg"
            wideLabel
          />
        {/if}
      {/snippet}
    </SubnavToolbar>
    <ContainerPage>
      <ListsIndexRows builtIns={{ watchlist, favorites }} {status} {slug} />
    </ContainerPage>
  </div>
</UserCoverPage>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-lists-index-page {
    @include section-surface;
  }
</style>
