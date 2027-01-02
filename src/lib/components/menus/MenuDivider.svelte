<script lang="ts">
  import { DropdownMenu } from 'bits-ui';
</script>

<DropdownMenu.Separator class="trakt-menu-divider" />

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  :global(.trakt-menu-divider) {
    @include menu-divider;
  }
</style>
