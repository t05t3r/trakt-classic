<script lang="ts">
  const { count }: { count: number } = $props();
</script>

<span class="trakt-count-box">{count}</span>

<style lang="scss">
  .trakt-count-box {
    display: inline-block;
    padding-inline: var(--ni-4);
    border-radius: var(--border-radius-s);
    background: var(--color-count-fill);
    color: var(--color-text-muted);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-text-small);
    font-weight: var(--font-weight-heading-light);
    line-height: var(--ni-19);
  }
</style>
