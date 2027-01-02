<script lang="ts">
  const { title, level = 2 }: { title: string; level?: 1 | 2 } = $props();
</script>

<svelte:element this={`h${level}`} class="trakt-hidden-heading">
  {title}
</svelte:element>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // Names a page or a section to a screen reader where the page shows no heading for it.
  .trakt-hidden-heading {
    @include visually-hidden;
  }
</style>
