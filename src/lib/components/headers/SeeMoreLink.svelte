<script lang="ts">
  import { resolve } from '$app/paths';
  import SeeMoreIcon from './SeeMoreIcon.svelte';
  import type { SeeMoreLinkProps } from './SeeMoreLinkProps.ts';

  const { href, label, context }: SeeMoreLinkProps = $props();

  const name = $derived(context ? `${label} ${context}` : label);
</script>

<!-- The name stays on phones too, where the text is hidden. -->
<a class="trakt-see-more-link" href={resolve(href)} aria-label={name}>
  <span class="see-more-text">{label}</span>
  <SeeMoreIcon />
</a>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-see-more-link {
    @include tinted-link-style;

    display: inline-flex;
    align-items: center;
    color: var(--color-text-help);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-heading-light);
    line-height: var(--line-height-see-more);
    text-transform: uppercase;

    .see-more-text {
      @include for-mobile {
        display: none;
      }
    }

    :global(.trakt-see-more-icon) {
      margin-inline-start: var(--ni-7);
    }

    // The arrow alone is an icon button, whose box hangs past the arrow, all the heading lays out.
    @include for-mobile {
      @include hanging-icon-control;

      :global(.trakt-see-more-icon) {
        margin-inline-start: var(--ni-0);
      }
    }
  }
</style>
