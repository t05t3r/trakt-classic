<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import { holdPressedFocus } from '#lib/utils/focus/holdPressedFocus.ts';
  import EmptyState from './EmptyState.svelte';
  import type { SectionErrorProps } from './SectionErrorProps.ts';

  const { status, fallback, describedBy }: SectionErrorProps = $props();
</script>

<EmptyState>
  <span role="alert">
    {status.isRateLimited
      ? m.error_text_section_rate_limited()
      : m.error_text_section_load()}
  </span>
  <button
    type="button"
    class="section-error-retry"
    aria-describedby={describedBy}
    onclick={() => status.retry()}
    {@attach holdPressedFocus(() => fallback)}
  >
    {m.button_text_retry()}
  </button>
</EmptyState>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .section-error-retry {
    @include button-reset;
    @include box-action;
  }
</style>
