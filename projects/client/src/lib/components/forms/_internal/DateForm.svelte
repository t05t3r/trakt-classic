<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import type { DateFormProps } from './DateFormProps.ts';

  const {
    children,
    dismissLabel,
    onDismiss,
    onSubmit,
    noValidate,
  }: DateFormProps = $props();

  const submit = (
    event: SubmitEvent & { currentTarget: HTMLFormElement },
  ) => {
    event.preventDefault();
    onSubmit(event.currentTarget);
  };
</script>

<form class="trakt-date-form" novalidate={noValidate} onsubmit={submit}>
  {@render children()}

  <button class="date-form-apply" type="submit">
    {m.button_text_apply()}
  </button>
  <button class="date-form-dismiss" type="button" onclick={onDismiss}>
    {dismissLabel}
  </button>
</form>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-date-form {
    padding-block: var(--popover-padding-block);
    padding-inline: var(--popover-padding-inline);

    .date-form-apply {
      @include accent-button;

      border-radius: var(--border-radius-none);
    }

    .date-form-dismiss {
      @include button-reset;
      @include content-link-style;

      margin-inline-start: var(--ni-15);
      font-family: var(--font-family-body);
      font-size: var(--font-size-small);
    }
  }
</style>
