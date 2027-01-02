export type AccountFailure = Readonly<{
  error: Error;
  retry: () => void;
}>;
