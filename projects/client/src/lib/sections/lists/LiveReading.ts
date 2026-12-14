// The live values' own reading, undefined until it lands, with those values and their key.
export type LiveReading<V, R> = Readonly<{
  live: R | undefined;
  values: V;
  key: string;
}>;
