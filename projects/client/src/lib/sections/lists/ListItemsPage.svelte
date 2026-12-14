<script
  lang="ts"
  generics="V extends Readonly<{ page: number }>, R extends ListItemsSectionReading<RowOf<R>> & { cover: ImageUrl | undefined }"
>
  import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
  import UserCoverPage from '$lib/sections/layout/UserCoverPage.svelte';
  import type { ListItemsPageProps, RowOf } from './ListItemsPageProps.ts';
  import ListItemsSection from './ListItemsSection.svelte';
  import type { ListItemsSectionReading } from './ListItemsSectionProps.ts';
  import ListReader from './ListReader.svelte';
  import ReadingHold from './ReadingHold.svelte';
  import { type HeldReading, holdShownReading } from './_internal/holdShownReading.ts';

  const {
    values,
    read,
    coverChoice,
    heading,
    cellSelector,
    emptyText,
    toolbar: pageToolbar,
    grid: pageGrid,
  }: ListItemsPageProps<V, R> = $props();
</script>

{#if values}
  {@const current = values}
  <ListReader values={current} {read}>
    {#snippet children(live, key)}
      <ReadingHold {live} values={current} {key} hold={holdShownReading}>
        {#snippet children(held: HeldReading<V, R>)}
          <UserCoverPage cover={held.shown.reading?.cover} {coverChoice}>
            <ListItemsSection
              reading={held.section}
              pending={held.pending}
              {heading}
              {cellSelector}
              emptyText={emptyText(current, held.live)}
            >
              {#snippet toolbar(host)}
                {@render pageToolbar({
                  values: current,
                  reading: held.live,
                  host,
                })}
              {/snippet}
              {#snippet grid(rows)}
                {@render pageGrid(rows, held.shown.values, held.shown.key)}
              {/snippet}
            </ListItemsSection>
          </UserCoverPage>
        {/snippet}
      </ReadingHold>
    {/snippet}
  </ListReader>
{/if}
