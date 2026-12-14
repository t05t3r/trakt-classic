type CreateCooldownParams = {
  readonly windowMs: number;
};

export function createCooldown({ windowMs }: CreateCooldownParams): {
  tryAccept: (key: string) => boolean;
  reset: () => void;
} {
  const lastAcceptedAt = new Map<string, number>();

  // Only an accepted call stamps the key, so refused calls never extend the window.
  const tryAccept = (key: string): boolean => {
    const now = Date.now();
    const last = lastAcceptedAt.get(key);
    // A clock stepped back reads as outside the window, so it cannot lock the key.
    const elapsed = last === undefined ? Infinity : now - last;
    if (elapsed >= 0 && elapsed < windowMs) return false;

    lastAcceptedAt.set(key, now);
    return true;
  };

  const reset = () => lastAcceptedAt.clear();

  return { tryAccept, reset };
}
