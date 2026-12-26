<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { holdPressedFocus } from '$lib/utils/focus/holdPressedFocus.ts';
  import EmptyState from './EmptyState.svelte';
  import type { SectionErrorProps } from './SectionErrorProps.ts';

  const { status, fallback, describedBy }: SectionErrorProps = $props();
</script>

<EmptyState>
  {status.isRateLimited
    ? m.error_text_section_rate_limited()
    : m.error_text_section_load()}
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
  @use '$style/scss/mixins/index' as *;

  .section-error-retry {
    @include button-reset;
    @include content-link-style($underlined: true);
    @include hit-area(var(--ni-24));

    position: relative;
  }
</style>
