<script lang="ts">
  import IconAlertCircle from '@tabler/icons-svelte/icons/alert-circle';

  const { message }: { message: string } = $props();
</script>

<p class="trakt-failure-line" role="alert">
  <IconAlertCircle class="failure-line-glyph" aria-hidden="true" />
  <span>{message}</span>
</p>

<style lang="scss">
  .trakt-failure-line {
    display: flex;
    align-items: center;
    gap: var(--ni-6);
    margin: var(--ni-0);
    color: var(--color-text-primary);
    font-size: var(--font-size-small);

    :global(.failure-line-glyph) {
      flex-shrink: 0;
      width: var(--ni-18);
      height: var(--ni-18);
      color: var(--color-danger);
    }
  }
</style>
