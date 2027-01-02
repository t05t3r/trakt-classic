<script lang="ts">
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import { droppedAtOf } from '$lib/features/filters/droppedAtOf.ts';
  import UserGridCard from '$lib/features/media-card/components/UserGridCard.svelte';
  import type { FavoritedInput } from '$lib/features/media-card/toFavoritedInput.ts';
  import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';

  const { entry }: { entry: FavoritedInput } = $props();

  const { dropped } = useUser();

  const card = $derived(toListItemCard(entry));
  // Left unread for a movie, which cannot be dropped, so its page requests no drops.
  const showDrops = $derived(entry.type === 'show' ? dropped : undefined);
</script>

<UserGridCard {card} {...droppedAtOf({ card }, $showDrops)} />
