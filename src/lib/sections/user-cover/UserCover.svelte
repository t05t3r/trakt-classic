<script lang="ts">
  import { resolve } from '$app/paths';
  import CaptionTag from '#lib/components/badges/CaptionTag.svelte';
  import HiddenHeading from '#lib/components/headers/HiddenHeading.svelte';
  import HeroBackdrop from '#lib/features/image/components/HeroBackdrop.svelte';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import { toDisplayableName } from '#lib/utils/profile/toDisplayableName.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import type { UserCoverProps } from './_internal/UserCoverProps.ts';

  const {
    cover,
    user,
    isPrivate = false,
    tabs,
    hasFade = false,
    subtitle,
  }: UserCoverProps = $props();

  const DASHBOARD = UrlBuilder.dashboard();
</script>

<section class={['trakt-user-cover', { 'has-tabs': tabs !== undefined }]}>
  <HeroBackdrop src={cover} position="cover" />
  {#if !tabs || hasFade}
    <div class="cover-shade"></div>
  {/if}
  <div class="cover-content">
    <ContainerPage>
      {#if user}
        {const name = $derived(toDisplayableName(user))}
        {#snippet avatar()}
          <LazyImage src={user.avatar.url} alt="" kind="avatar" loading="eager" />
        {/snippet}
        <div class="cover-identity">
          {#if tabs}
            <!-- The name links to the same page, so the avatar's link stays out of the tab order. -->
            <a class="cover-avatar" href={resolve(DASHBOARD)} tabindex="-1" aria-hidden="true">
              {@render avatar()}
            </a>
          {:else}
            <div class="cover-avatar">{@render avatar()}</div>
          {/if}
          <h1 class="cover-title">
            {#if tabs}
              <a class="cover-name" href={resolve(DASHBOARD)}>{name}</a>
            {:else}
              {name}
            {/if}
            {#if isPrivate}
              <CaptionTag color="generic">{m.text_private()}</CaptionTag>
            {/if}
          </h1>
          {#if subtitle}
            <p class="cover-subtitle">{subtitle}</p>
          {/if}
        </div>
      {:else}
        <HiddenHeading level={1} title={m.label_profile_navigation()} />
      {/if}
    </ContainerPage>
  </div>
  {#if tabs}
    <div class="cover-tabs">{@render tabs()}</div>
  {/if}
</section>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-user-cover {
    position: relative;
    overflow: hidden;
    height: var(--cover-height-tabless);
    background: var(--color-background);
    color: var(--color-text-primary);

    &.has-tabs {
      height: var(--cover-height-slim);
    }

    .cover-shade {
      position: absolute;
      inset: var(--ni-0);
      background: var(--gradient-cover-fade-tabless);
    }

    &.has-tabs .cover-shade {
      background: var(--gradient-cover-fade);
    }

    .cover-content {
      position: relative;
      height: 100%;
      background: var(--color-cover-tint);
    }

    .cover-identity {
      // Contains the floated avatar.
      display: flow-root;
      padding-block-start: var(--cover-content-offset);
      padding-inline-start: var(--cover-avatar-inset);
    }

    .cover-avatar {
      @include ringed-avatar(
        var(--color-avatar-ring-l),
        var(--avatar-ring-l),
        var(--color-avatar-ring-l)
      );

      display: block;
      float: inline-start;
      width: var(--avatar-size-cover);
      height: var(--avatar-size-cover);
      margin-inline-end: var(--cover-avatar-gap);
    }

    .cover-title {
      // Centre the private tag on the name.
      --caption-tag-margin-block-end: var(--ni-0);
      --caption-tag-vertical-align: middle;

      // Its own formatting root, so a long name in one box wraps beside the floated avatar, not under it.
      display: flow-root;
      margin: var(--ni-0);
      padding-block-start: var(--cover-title-padding-block-start);
      font-size: var(--font-size-cover-title);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);
      overflow-wrap: anywhere;
      text-shadow: var(--text-shadow-on-image);
    }

    .cover-name {
      @include inherited-link-style;
      @include wrapping-link;
    }

    .cover-subtitle {
      margin: var(--ni-0);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-cover-subtitle);
      font-weight: var(--font-weight-heading-light);
      text-shadow: var(--text-shadow-on-image);
    }

    .cover-tabs {
      position: absolute;
      inset-inline: var(--ni-0);
      inset-block-end: var(--ni-0);
    }

    // Classic leaves the tab-less cover's fade off phones.
    @include for-mobile {
      &:not(.has-tabs) .cover-shade {
        display: none;
      }
    }
  }
</style>
