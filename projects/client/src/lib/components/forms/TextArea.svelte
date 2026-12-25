<script lang="ts">
  import type { TextAreaProps } from './_internal/TextAreaProps.ts';

  let { label, value = $bindable(), ...rest }: TextAreaProps = $props();
</script>

<textarea
  {...rest}
  class="trakt-text-area"
  rows="4"
  aria-label={label}
  bind:value
></textarea>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-text-area {
    @include glowing-field;
    @include control-font;

    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    margin: var(--ni-0);
    padding-block: var(--ni-6);
    padding-inline: var(--ni-9);
    color: var(--color-text-primary);
    resize: none;

    &::placeholder {
      color: var(--color-text-help);
      opacity: 1;
    }
  }
</style>
