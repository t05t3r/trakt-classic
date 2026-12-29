import type { QuickActionsTarget } from '$lib/features/media-actions/components/QuickActionsProps.ts';
import type { PersonOrigin } from '$lib/requests/models/PersonOrigin.ts';

export function toPersonOrigin(target: QuickActionsTarget): PersonOrigin {
  switch (target.type) {
    case 'movie':
    case 'show':
      return { type: target.type, id: target.id };
    case 'season':
    case 'episode':
      return { type: 'show', id: target.show.id };
  }
}
