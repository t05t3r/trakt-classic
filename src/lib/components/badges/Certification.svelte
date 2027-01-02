<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import { toCertificationText } from './_internal/toCertificationText.ts';

  const { certification }: { certification: string } = $props();

  const description = $derived(toCertificationText(certification));
</script>

<span
  class="trakt-certification"
  {@attach hint(() =>
    description == null ? undefined : { content: description }
  )}
>{certification}</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-certification {
    @include outlined-label-box;

    margin-inline-start: var(--ni-10);
    padding-inline: var(--ni-4);
    border-color: var(--color-certification-border);
    vertical-align: middle;
    transition:
      background-color var(--transition-default),
      color var(--transition-default);

    @include for-mouse {
      &:hover {
        background-color: var(--color-certification-background-hover);
        color: var(--color-certification-text-hover);
      }
    }
  }
</style>
