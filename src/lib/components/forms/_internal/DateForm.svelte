<script lang="ts">
  import AccentButton from '#lib/components/buttons/AccentButton.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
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

  <AccentButton label={m.button_text_apply()} type="submit" />
  <button class="date-form-dismiss" type="button" onclick={onDismiss}>
    {dismissLabel}
  </button>
</form>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-date-form {
    padding-block: var(--popover-padding-block);
    padding-inline: var(--popover-padding-inline);

    .date-form-dismiss {
      @include button-reset;
      @include content-link-style;
      @include hit-area;

      margin-inline-start: var(--ni-15);
      font-family: var(--font-family-body);
      font-size: var(--font-size-small);
    }
  }
</style>
