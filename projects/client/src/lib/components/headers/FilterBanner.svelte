<script lang="ts">
  import ClearButton from '$lib/components/buttons/ClearButton.svelte';
  import type { FilterBannerProps } from './FilterBannerProps.ts';

  const {
    line,
    name,
    clearLabel,
    onClear,
    image,
    above,
    after,
    below,
  }: FilterBannerProps = $props();
</script>

<div class="trakt-filter-banner">
  {@render image?.()}
  <div class="banner-text">
    <span class="banner-line">{line}</span>
    {@render above?.()}
    {#if name !== undefined}
      <span class="banner-title">
        <span class="banner-name">{name}</span>
        {@render after?.()}
      </span>
    {/if}
    {@render below?.()}
  </div>
  <ClearButton label={clearLabel} onclick={onClear} />
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-filter-banner {
    display: flex;
    align-items: center;
    gap: var(--ni-20);

    .banner-text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ni-2);
      min-width: var(--ni-0);
    }

    .banner-line {
      color: var(--color-text-help);
      font-size: var(--font-size-tag);
      letter-spacing: var(--ni-1);
      text-transform: uppercase;
    }

    .banner-name {
      font-family: var(--font-family-heading);
      font-size: var(--font-size-h3);
      font-weight: var(--font-weight-heading);
    }

    // On phones an image that fills the line, as a List's poster fan does, puts the text under it.
    @include for-mobile {
      flex-wrap: wrap;
      row-gap: var(--gap-m);
    }
  }
</style>
