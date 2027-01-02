<script lang="ts">
  import RankBadge from '#lib/components/badges/RankBadge.svelte';
  import MarkdownBody from '#lib/components/markdown/MarkdownBody.svelte';
  import ClampedText from '#lib/components/text/ClampedText.svelte';
  import type { ListRowProps } from './ListRowProps.ts';

  const { name, href, tags, owner, description, posters, rank, stats, actions }: ListRowProps =
    $props();
</script>

<div class="trakt-list-row">
  <div class="list-row-posters">
    {#if rank !== undefined}
      <div class="list-row-rank"><RankBadge {rank} /></div>
    {/if}
    {#if href}
      <!-- The list name links to the same page. -->
      <a class="list-row-fan-link" {href} tabindex="-1" aria-hidden="true">
        {@render posters()}
      </a>
    {:else}
      {@render posters()}
    {/if}
  </div>
  <div class="list-row-info">
    <div class="list-row-title">
      <h3 class="list-row-name">
        {#if href}
          <a class="list-row-name-link" {href}>{name}</a>
        {:else}
          {name}
        {/if}
      </h3>
      {#if tags}
        <div class="list-row-tags">{@render tags()}</div>
      {/if}
    </div>
    {@render owner()}
    {#if description}
      <div class="list-row-overview">
        <ClampedText fit="container">
          <MarkdownBody markdown={description} />
        </ClampedText>
      </div>
    {/if}
    <div class="list-row-stats">
      <div class="list-row-figures">{@render stats()}</div>
      {#if actions}
        <div class="list-row-actions">{@render actions()}</div>
      {/if}
    </div>
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-list-row {
    display: flex;
    gap: var(--gap-l);
    padding-block: var(--gap-l);
    border-block-end: var(--border-thickness-xxs) solid var(--color-border);

    // A rule directly after the row stands for its line, whose room stays.
    &:has(+ :global(hr)) {
      border-block-end-color: transparent;
    }

    // Places the rank, which sits outside the collage's clip.
    .list-row-posters {
      position: relative;
      flex: none;
    }

    // As wide as the front poster at rest, so the rank centres on it; the box
    // lets the pointer through to the posters it covers.
    .list-row-rank {
      @include rank-overhang;

      pointer-events: none;
      inset-inline-start: var(--ni-0);
      display: flex;
      justify-content: center;
      width: var(--poster-stack-poster-width);
    }

    // An empty stack's label takes the link's colour, and so its hover.
    .list-row-fan-link {
      --poster-stack-label-color: currentColor;

      @include tinted-link-style;

      display: block;
      color: var(--color-text-secondary);
    }

    // Stretched to the collage's height, it gives the description what the
    // title, owner and stats leave.
    .list-row-info {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--gap-xs);
      min-width: var(--ni-0);
    }

    .list-row-title {
      display: flex;
      gap: var(--gap-s);
      align-items: flex-start;
    }

    .list-row-name {
      flex: 1;
      min-width: var(--ni-0);
      margin: var(--ni-0);
      font-size: var(--font-size-h2-compact);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
    }

    .list-row-name-link {
      @include inherited-link-style;
      @include wrapping-link;
    }

    .list-row-tags {
      flex: none;
    }

    .list-row-overview {
      --clamp-shade-color: var(--color-surface);

      display: flex;
      flex: 1 1 0;
      flex-direction: column;
      color: var(--color-text-tertiary);
      font-size: var(--font-size-text);
      line-height: var(--line-height-text);
      overflow-wrap: break-word;
    }

    .list-row-stats {
      // The figures show their words by its width.
      container-type: inline-size;
      display: flex;
      gap: var(--gap-xs);
      // The actions stay on the first line of figures that take two.
      align-items: flex-start;
      margin-block-start: auto;
    }

    .list-row-figures {
      display: flex;
      flex: 1;
      flex-wrap: wrap;
      gap: var(--gap-xs);
      min-width: var(--ni-0);
    }

    .list-row-actions {
      flex: none;
    }

    // Phones stack the collage above the info.
    @include for-mobile {
      flex-direction: column;
      gap: var(--gap-m);

      .list-row-rank {
        width: var(--poster-stack-poster-width-mobile);
      }

      .list-row-overview {
        display: block;
        flex: none;
      }
    }
  }
</style>
