// The labels may name more values than are listed; the choices keep the narrower type.
export function toChoices<K extends string>(
  values: ReadonlyArray<K>,
  labels: Readonly<Record<NoInfer<K>, () => string>>,
) {
  return values.map((value) => ({ value, label: labels[value]() }));
}
