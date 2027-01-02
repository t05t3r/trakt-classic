<script lang="ts">
  import type { Snippet } from 'svelte';

  const { heading, children }: { heading: string; children: Snippet } =
    $props();

  const headingId = $props.id();
</script>

<div class="trakt-search-panel-group" role="group" aria-labelledby={headingId}>
  <h2 id={headingId} class="search-group-heading">{heading}</h2>
  {@render children()}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-search-panel-group {
    .search-group-heading {
      @include sidenav-heading-look;

      margin: var(--ni-0) var(--ni-0) var(--ni-10);
    }
  }
</style>
