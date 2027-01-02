<script lang="ts">
  import type { DateFieldProps } from './DateFieldProps.ts';

  let {
    label,
    type,
    value = $bindable(),
    min,
    max,
    required = false,
  }: DateFieldProps = $props();
</script>

<label class="trakt-date-field">
  <span class="date-field-label">{label}</span>
  <span class="date-field-box">
    <input class="date-field-input" {type} {min} {max} {required} bind:value />
  </span>
</label>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-date-field {
    display: block;

    .date-field-label {
      @include label-font;

      display: block;
      color: var(--color-text-muted);
      text-transform: uppercase;
    }

    // iOS Safari adds a date input's own padding and border to its size, so this box carries them.
    .date-field-box {
      @include glowing-field;

      display: flex;
      align-items: center;
      box-sizing: border-box;
      block-size: var(--control-height);
      margin-block-end: var(--ni-10);
      padding-block: var(--ni-6);
      padding-inline: var(--ni-12);
    }

    .date-field-input {
      // The box's glow stands in for it.
      @include no-focus-ring;

      box-sizing: border-box;
      inline-size: 100%;
      min-inline-size: var(--ni-0);
      padding: var(--ni-0);

      border: none;
      background: transparent;
      color: var(--color-text-tertiary);
      font-size: var(--font-size-field);

      &::-webkit-date-and-time-value {
        text-align: start;
      }
    }
  }
</style>
