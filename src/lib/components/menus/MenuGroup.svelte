<script lang="ts">
  import { DropdownMenu } from 'bits-ui';
  import type { MenuGroupProps } from './_internal/MenuGroupProps.ts';

  const { heading, children }: MenuGroupProps = $props();
</script>

<DropdownMenu.Group>
  <DropdownMenu.GroupHeading class="trakt-menu-group-heading">
    {heading}
  </DropdownMenu.GroupHeading>
  {@render children()}
</DropdownMenu.Group>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  :global(.trakt-menu-group-heading) {
    @include sidenav-heading-look;

    padding-inline: var(--dropdown-padding-inline);
  }
</style>
