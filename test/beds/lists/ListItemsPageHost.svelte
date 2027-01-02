<script lang="ts">
  import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
  import type { UserCoverChoice } from '$lib/sections/layout/UserCoverChoice.ts';
  import ListItemsPage from '$lib/sections/lists/ListItemsPage.svelte';
  import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';
  import type { Observable } from 'rxjs';

  type HostValues = Readonly<{ page: number; sort?: string }>;

  type HostReading =
    & ListItemsSectionReading<Readonly<{ id: number; title: string }>>
    & Readonly<{ cover: ImageUrl | undefined }>;

  type ListItemsPageHostProps = {
    values: HostValues | undefined;
    read: (values: HostValues) => Observable<HostReading>;
    coverChoice?: UserCoverChoice;
  };

  const {
    values,
    read,
    coverChoice = { selected: 'lists' },
  }: ListItemsPageHostProps = $props();
</script>

<ListItemsPage
  {values}
  {read}
  {coverChoice}
  hiddenHeading="Rows"
  emptyText={({ page }, reading) =>
    `Nothing on page ${page} of ${reading?.pages.total}`}
>
  {#snippet toolbar({ values: current, reading })}
    <output aria-label="Toolbar reading">Page {current.page}, {reading?.status.kind ?? 'unread'}</output>
  {/snippet}
  {#snippet grid(rows, current, key)}
    <ul class="trakt-poster-grid" aria-label="Grid under {key}">
      {#each rows as row (row.id)}
        <li>
          <button type="button">{row.title} on page {current.page}</button>
        </li>
      {/each}
    </ul>
  {/snippet}
</ListItemsPage>
