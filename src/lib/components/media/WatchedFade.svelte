<script lang="ts">
  import type { WatchedFadeProps } from './WatchedFadeProps.ts';

  const { isFaded, children }: WatchedFadeProps = $props();
</script>

<div class={['trakt-watched-fade', { 'is-faded': isFaded }]}>
  {@render children()}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-watched-fade.is-faded {
    @include watched-fade;
  }
</style>
