<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { createFocusRetention } from '$lib/utils/focus/createFocusRetention.ts';
  import type { Attachment } from 'svelte/attachments';
  import EmptyState from './EmptyState.svelte';
  import type { SectionErrorProps } from './SectionErrorProps.ts';

  const { status, fallback, describedBy }: SectionErrorProps = $props();

  const retention = createFocusRetention();

  // Remembered on the press, since a Safari click leaves the focus on the body.
  const retryInPlace = (button: HTMLButtonElement) => {
    retention.remember(button);
    status.retry();
  };

  // A pressed retry may unmount its own button, so the fallback holds the focus it drops.
  const holdFocusOnLeave: Attachment<HTMLButtonElement> = () => () =>
    retention.settle(fallback);
</script>

<EmptyState>
  {status.isRateLimited
    ? m.error_text_section_rate_limited()
    : m.error_text_section_load()}
  <button
    type="button"
    class="section-error-retry"
    aria-describedby={describedBy}
    onclick={({ currentTarget }) => retryInPlace(currentTarget)}
    {@attach holdFocusOnLeave}
  >
    {m.button_text_retry()}
  </button>
</EmptyState>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .section-error-retry {
    @include link-button;
    @include content-link-style;

    text-decoration: underline;
  }
</style>
