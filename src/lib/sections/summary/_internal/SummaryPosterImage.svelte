<script lang="ts">
  import { resolve } from '$app/paths';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { toTargetKey } from '#lib/features/media-actions/toTargetKey.ts';
  import UserRatingCorner from '#lib/features/media-card/components/UserRatingCorner.svelte';
  import type { SummaryPosterImageProps } from './SummaryPosterImageProps.ts';

  const {
    src,
    href,
    title,
    ratingTarget,
    class: className,
    loading,
    ratingSize,
  }: SummaryPosterImageProps = $props();

  const posterName = $derived(
    title ? m.image_alt_media_poster({ title }) : m.image_alt_media_poster_untitled(),
  );
  const posterClass = $derived(['poster-image', className]);
</script>

{#snippet image()}
  <LazyImage {src} alt={posterName} kind="poster" {loading} />
{/snippet}

<!-- The corner sits beside the link, so the link keeps the poster's name. -->
<div class="trakt-summary-poster-image">
  <!-- The label gives the poster's name while the image is hidden: only the placeholder shows, or the load failed. -->
  {#if href}
    <a class={posterClass} href={resolve(href)} aria-label={posterName}>
      {@render image()}
    </a>
  {:else}
    <div class={posterClass}>{@render image()}</div>
  {/if}
  {#if ratingTarget}
    {#key toTargetKey(ratingTarget.type, ratingTarget.id)}
      <UserRatingCorner target={ratingTarget} size={ratingSize} />
    {/key}
  {/if}
</div>

<style lang="scss">
  .trakt-summary-poster-image {
    position: relative;

    .poster-image {
      display: block;
    }
  }
</style>
