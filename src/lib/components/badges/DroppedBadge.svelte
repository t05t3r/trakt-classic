<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import IconCircleMinus from '@tabler/icons-svelte/icons/circle-minus';
  import { toDroppedText } from './toDroppedText.ts';

  const { droppedAt, size }: { droppedAt: Date; size?: 'sm' } = $props();

  const label = $derived(toDroppedText(droppedAt));
</script>

<div class="trakt-dropped-badge" data-size={size}>
  <span
    class="dropped-badge-glyph"
    role="img"
    aria-label={label}
    {@attach hint(() => ({ content: label }))}
  >
    <IconCircleMinus class="dropped-badge-icon" aria-hidden="true" />
  </span>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-dropped-badge {
    --dropped-badge-size: var(--icon-size-badge-dropped);

    @include tinted-link-style(var(--color-text-primary));

    position: absolute;
    inset: var(--ni-0);
    display: grid;
    place-items: center;
    color: var(--color-text-tertiary);

    &[data-size='sm'] {
      --dropped-badge-size: var(--icon-size-badge-dropped-sm);
    }

    @include for-mobile {
      --dropped-badge-size: var(--icon-size-badge-dropped-sm);
    }

    .dropped-badge-glyph {
      display: grid;
      place-items: center;
    }

    :global(.dropped-badge-icon) {
      width: var(--dropped-badge-size);
      height: var(--dropped-badge-size);
      stroke-width: var(--icon-stroke-badge);
    }
  }
</style>
