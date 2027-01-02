<script
  lang="ts"
  generics="V extends Readonly<{ page: number }>, R extends ListItemsSectionReading<RowOf<R>> & { cover: ImageUrl | undefined }"
>
  import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
  import UserCoverPage from '#lib/sections/layout/UserCoverPage.svelte';
  import type { ListItemsPageProps, RowOf } from './ListItemsPageProps.ts';
  import ListItemsSection from './ListItemsSection.svelte';
  import type { ListItemsSectionReading } from './ListItemsSectionProps.ts';
  import ListReader from '#lib/features/query/ListReader.svelte';
  import ReadingHold from './ReadingHold.svelte';
  import { type HeldReading, holdShownReading } from './holdShownReading.ts';

  const {
    values,
    read,
    coverChoice,
    hiddenHeading,
    heading,
    cellSelector,
    emptyText,
    toolbar: pageToolbar,
    grid: pageGrid,
  }: ListItemsPageProps<V, R> = $props();
</script>

{#if values}
  <ListReader {values} {read}>
    {#snippet children(live, key)}
      <ReadingHold {live} {values} {key} hold={holdShownReading}>
        {#snippet children(held: HeldReading<V, R>)}
          <UserCoverPage
            cover={held.shown.reading?.cover}
            {coverChoice}
            {hiddenHeading}
          >
            <ListItemsSection
              reading={held.section}
              pending={held.pending}
              {heading}
              {cellSelector}
              emptyText={emptyText(values, held.live)}
            >
              {#snippet toolbar(host)}
                {@render pageToolbar({
                  values,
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
