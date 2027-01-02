<script lang="ts">
  import { resolve } from '$app/paths';
  import type { OnwardLinkProps } from './OnwardLinkProps.ts';
  import SeeMoreIcon from './SeeMoreIcon.svelte';

  const { href, label }: OnwardLinkProps = $props();
</script>

<a class="trakt-onward-link" href={resolve(href)}>
  {label}
  <SeeMoreIcon />
</a>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-onward-link {
    @include sidebar-entry-look;
    @include tinted-link-style(var(--color-text-primary));

    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;

    :global(.trakt-see-more-icon) {
      flex-shrink: 0;
    }
  }
</style>
