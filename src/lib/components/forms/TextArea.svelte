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
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-text-area {
    @include glowing-field;
    @include field-placeholder;
    @include control-font;

    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    margin: var(--ni-0);
    padding-block: var(--ni-6);
    padding-inline: var(--ni-9);
    color: var(--color-text-primary);
    font-size: var(--font-size-field);
    resize: none;
  }
</style>
