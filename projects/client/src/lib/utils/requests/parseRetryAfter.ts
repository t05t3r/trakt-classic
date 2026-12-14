export function parseRetryAfter(value: string | null): number | undefined {
  if (value === null || value.trim() === '') return;

  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}
