<script lang="ts">
  const { title }: { title: string } = $props();
</script>

<h2 class="trakt-hidden-heading">{title}</h2>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // Names a section to a screen reader where the page shows no heading for it.
  .trakt-hidden-heading {
    @include visually-hidden;
  }
</style>
