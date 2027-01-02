<script lang="ts">
  import type { LazyImageProps } from './_internal/LazyImageProps.ts';
  import LazyImage from './LazyImage.svelte';

  const { src, isVip }: { src: LazyImageProps['src']; isVip: boolean } = $props();
</script>

<!-- As wide as its box: the caller sizes it, and names the person beside it. -->
<span class="trakt-ringed-avatar" data-tier={isVip ? 'vip' : 'regular'}>
  <LazyImage {src} alt="" kind="avatar" />
</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-ringed-avatar {
    @include ringed-avatar;

    display: block;

    &[data-tier='vip'] {
      border-color: var(--color-avatar-ring-vip);
    }
  }
</style>
