<script lang="ts">
  import { resolve } from '$app/paths';
  import MenuRow from '#lib/components/menus/MenuRow.svelte';
  import { useUser } from '#lib/features/auth/stores/useUser.ts';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { profileMenuItems } from '#lib/features/navigation/profileMenuItems.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import IconChevronDown from '@tabler/icons-svelte/icons/chevron-down';
  import NavMenu from './_internal/NavMenu.svelte';

  const profile = useUser().settings;

  const label = $derived.by(() => {
    if (!$profile) return m.button_label_profile_menu_loading();

    const { username, isVip } = $profile;
    return isVip
      ? m.button_label_profile_menu_vip({ username })
      : m.button_label_profile_menu({ username });
  });
</script>

<div class="trakt-profile-menu">
  <NavMenu
    {label}
    items={profileMenuItems}
    slug={$profile?.slug}
  >
    {#snippet trigger()}
      <span class="profile-trigger">
        {#if $profile}
          <span class="profile-name bold ellipsis">
            {$profile.username}
          </span>
        {/if}
        <span
          class="profile-avatar"
          data-tier={$profile?.isVip ? 'vip' : 'regular'}
        >
          <LazyImage src={$profile?.avatar.url} alt="" kind="avatar" />
        </span>
        <IconChevronDown
          class="profile-chevron trakt-icon-expander"
          aria-hidden="true"
        />
      </span>
    {/snippet}

    {#snippet action(row)}
      <form
        class="profile-sign-out"
        role="none"
        method="post"
        action={resolve(UrlBuilder.auth.logout())}
        data-sveltekit-reload
      >
        <button type="submit" {...row}>
          <MenuRow variant="nav">{m.button_text_sign_out()}</MenuRow>
        </button>
      </form>
    {/snippet}
  </NavMenu>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-profile-menu {
    margin-inline-start: var(--ni-16);

    .profile-trigger {
      display: flex;
      align-items: center;
      justify-content: end;
      gap: var(--ni-8);
      min-width: var(--ni-130);
      height: var(--icon-button-size-navbar);
      padding-block: var(--ni-5);
      // Its menu's rows start at the same inset.
      padding-inline: var(--menu-padding-inline);
      box-sizing: border-box;
      color: var(--color-text-primary);
    }

    .profile-name {
      max-width: var(--ni-100);
      font-size: var(--font-size-nav);
      line-height: var(--ni-16);

      @include for-desktop-xl {
        max-width: var(--ni-400);
      }
    }

    .profile-avatar {
      flex-shrink: 0;
      width: var(--avatar-size-s);
      height: var(--avatar-size-s);
      box-sizing: border-box;
      overflow: hidden;
      border: var(--avatar-ring) solid var(--color-avatar-ring-header);
      border-radius: var(--border-radius-round);

      &[data-tier='vip'] {
        border-color: var(--color-avatar-ring-header-vip);
      }
    }

    :global(.profile-chevron) {
      @include control-glyph(var(--icon-size-inline));

      flex-shrink: 0;
    }

    .profile-sign-out {
      display: grid;
    }

    @include for-desktop-lg-and-below {
      .profile-trigger {
        min-width: unset;
        padding-inline: var(--ni-8);
      }

      .profile-name {
        display: none;
      }
    }

    @include for-mobile {
      margin-inline-start: var(--ni-0);

      :global(.profile-chevron) {
        display: none;
      }
    }
  }
</style>
