import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { getContext } from 'svelte';
import { CONFIRMATION_CONTEXT_KEY } from './CONFIRMATION_CONTEXT_KEY.ts';
import type { ConfirmationContext } from './ConfirmationContext.ts';

export function getConfirmationContext(): ConfirmationContext {
  return assertDefined(
    getContext<ConfirmationContext | undefined>(CONFIRMATION_CONTEXT_KEY),
    'getConfirmationContext must be used within a ConfirmationProvider',
  );
}
