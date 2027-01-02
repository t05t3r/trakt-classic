<script lang="ts">
  import IconLoader2 from '@tabler/icons-svelte/icons/loader-2';
</script>

<IconLoader2 class="trakt-pending-spinner" aria-hidden="true" />

<style lang="scss">
  // The caller sets the size and stroke to match the glyph the spinner stands in for or beside;
  // one that stands alone takes a heading glyph's.
  :global(.trakt-pending-spinner) {
    width: var(--pending-spinner-size, var(--icon-size-heading));
    height: var(--pending-spinner-size, var(--icon-size-heading));
    stroke-width: var(--pending-spinner-stroke, var(--icon-stroke-chrome));
    animation: spin var(--animation-duration-spin) linear infinite;
  }
</style>
