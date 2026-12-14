import { createCooldown } from '$lib/utils/timing/createCooldown.ts';
import { time } from '$lib/utils/timing/time.ts';

const HIDE_WINDOW_MS = time.seconds(0.5);
const HIDE_KEY = 'hide';

// Module state, so every Hide control shares one window across render hosts.
const cooldown = createCooldown({ windowMs: HIDE_WINDOW_MS });

export const hideWindow = {
  tryAccept: (): boolean => cooldown.tryAccept(HIDE_KEY),
  reset: cooldown.reset,
};
