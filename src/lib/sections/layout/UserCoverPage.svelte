<script lang="ts">
  import HiddenHeading from '$lib/components/headers/HiddenHeading.svelte';
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import ProfileTabs from '$lib/sections/user-cover/ProfileTabs.svelte';
  import UserCover from '$lib/sections/user-cover/UserCover.svelte';
  import type { UserCoverPageProps } from './_internal/UserCoverPageProps.ts';

  const { cover, coverChoice, hiddenHeading, children }: UserCoverPageProps =
    $props();

  const user = useUser().settings;
</script>

{#if 'owner' in coverChoice}
  <UserCover
    {cover}
    user={coverChoice.owner}
    isPrivate={coverChoice.owner.private}
    subtitle={coverChoice.subtitle}
  />
{:else}
  {const { selected, hasFade } = $derived(coverChoice)}
  <UserCover {cover} user={$user} isPrivate={$user?.isPrivate} {hasFade}>
    {#snippet tabs()}
      <ProfileTabs {selected} />
    {/snippet}
  </UserCover>
{/if}
{#if hiddenHeading}
  <HiddenHeading title={hiddenHeading} />
{/if}
{@render children()}
