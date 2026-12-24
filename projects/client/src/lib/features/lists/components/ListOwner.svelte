<script lang="ts">
  import { resolve } from '$app/paths';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import LazyImage from '$lib/features/image/components/LazyImage.svelte';
  import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';
  import type { ListOwnerProps } from './ListOwnerProps.ts';

  const { user, avatarHref }: ListOwnerProps = $props();
</script>

{#snippet avatarImage()}
  <span class="owner-avatar-ring" data-tier={user.isVip ? 'vip' : 'regular'}>
    <LazyImage src={user.avatar.url} alt="" kind="avatar" />
  </span>
{/snippet}

<div class="trakt-list-owner">
  <div class="owner-avatar">
    {#if avatarHref}
      <!-- A placeholder avatar drops the image that carries an alt, so the link carries the name. -->
      <a
        class="owner-avatar-link"
        href={resolve(avatarHref)}
        aria-label={toDisplayableName(user)}
      >
        {@render avatarImage()}
      </a>
    {:else}
      {@render avatarImage()}
    {/if}
  </div>
  <h4 class="owner-heading">
    <span>
      <MessageWithBold
        message={m.text_lists_by({ name: toDisplayableName(user) })}
      />
    </span>
    {#if user.isVip}
      <span class="owner-vip">{m.text_lists_tag_vip()}</span>
    {/if}
  </h4>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-list-owner {
    display: flex;
    gap: var(--gap-xs);
    align-items: center;

    .owner-avatar {
      flex: none;
      width: var(--avatar-size-s);
      height: var(--avatar-size-s);
    }

    .owner-heading {
      display: flex;
      flex-wrap: wrap;
      gap: var(--gap-xs);
      align-items: center;
      min-width: var(--ni-0);
      margin: var(--ni-0);
      font-size: var(--font-size-small);
      line-height: var(--line-height-heading);

      // The owner's name takes the heading weight, not the browser's bolder.
      :global(b) {
        font-weight: var(--font-weight-heading);
      }
    }

    // Read after the name, so the owner's heading names the tier.
    .owner-vip {
      @include visually-hidden;
    }

    .owner-avatar-ring {
      @include ringed-avatar;

      display: block;

      &[data-tier='vip'] {
        border-color: var(--color-avatar-ring-vip);
      }
    }

    .owner-avatar-link {
      position: relative;
      display: block;
      border-radius: var(--border-radius-round);

      // Drawn inside the box, round as the avatar that clips it.
      @include inset-focus-ring;
    }
  }
</style>
