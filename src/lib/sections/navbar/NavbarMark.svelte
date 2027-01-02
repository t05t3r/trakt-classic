<script lang="ts">
  import { resolve } from '$app/paths';
  import * as m from '#lib/features/i18n/messages.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import IconDeviceTv from '@tabler/icons-svelte/icons/device-tv';
</script>

<a
  class="trakt-navbar-mark"
  href={resolve(UrlBuilder.dashboard())}
  aria-label={m.text_app_name()}
>
  <IconDeviceTv aria-hidden="true" />
</a>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-navbar-mark {
    display: grid;
    place-items: center;
    width: var(--header-mark-size);
    height: var(--header-mark-size);
    border-radius: var(--border-radius-l);
    background: var(--color-accent);
    color: var(--color-text-primary);
    transition: background var(--transition-default);

    @include for-mouse {
      &:hover {
        background: var(--color-accent-hover);
      }
    }

    :global(svg) {
      @include control-glyph(var(--icon-size-navbar));
    }
  }
</style>
