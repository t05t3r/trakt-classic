import { createCooldown } from '$lib/utils/timing/createCooldown.ts';

type CreateWarnOnceParams = {
  readonly windowMs: number;
};

export function createWarnOnce(
  { windowMs }: CreateWarnOnceParams,
): (key: string, message: string) => void {
  const { tryAccept } = createCooldown({ windowMs });

  return (key, message) => {
    if (!tryAccept(key)) return;

    console.warn(message);
  };
}
