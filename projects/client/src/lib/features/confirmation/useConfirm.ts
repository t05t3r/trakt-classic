import { onDestroy } from 'svelte';
import { getConfirmationContext } from './_internal/getConfirmationContext.ts';
import type { ConfirmationParams } from './models/ConfirmationParams.ts';

export function useConfirm() {
  const { showConfirmation } = getConfirmationContext();
  let isDestroyed = false;
  onDestroy(() => {
    isDestroyed = true;
  });

  // Resolves false for a cancel or a refused request; only a second action reads 'alternate'.
  const confirmAsync = (
    params: ConfirmationParams,
  ): Promise<boolean | 'alternate'> => {
    // The provider outlives the page, so a late question would open over the next one.
    if (isDestroyed) return Promise.resolve(false);

    return new Promise((resolve) =>
      showConfirmation({
        ...params,
        onConfirm: () => resolve(true),
        onAlternate: () => resolve('alternate'),
        onCancel: () => resolve(false),
      })
    );
  };

  return { confirmAsync };
}
