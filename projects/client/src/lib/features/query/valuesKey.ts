// JSON.stringify gives undefined for undefined values, which the key's type hides.
export function valuesKey(values: unknown): string {
  return JSON.stringify(values) ?? '';
}
