import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
import { firstValueFrom } from 'rxjs';

// Each toast's message, newest first, as the toast store holds them.
export async function toastMessages(): Promise<ReadonlyArray<string>> {
  const toasts = await firstValueFrom(useToasts().toasts);

  return toasts.map(({ message }) => message);
}
