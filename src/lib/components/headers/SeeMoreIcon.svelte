<script lang="ts">
  import IconCircleChevronRight from '@tabler/icons-svelte/icons/circle-chevron-right';
</script>

<IconCircleChevronRight
  class="trakt-see-more-icon trakt-icon-directional"
  aria-hidden="true"
/>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  :global(.trakt-see-more-icon) {
    @include control-glyph;
  }
</style>
