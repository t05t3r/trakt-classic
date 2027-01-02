// `isInert` refuses input like `isBlocked` but shows no reason, as while a value it needs loads.
export type PlayGate = Readonly<{
  isInert: boolean;
  isBlocked: boolean;
  blockedReason: string | undefined;
}>;

type PlayGateParams = {
  // Whether the favourite or the rating is already set.
  isSet: boolean | undefined;
  hasPlay: boolean | undefined;
  reason: string;
};

const OPEN: PlayGate = {
  isInert: false,
  isBlocked: false,
  blockedReason: undefined,
};

const UNKNOWN: PlayGate = { ...OPEN, isInert: true };

// Only an add needs a Play: what is already set can always be changed or removed.
export function toPlayGate(
  { isSet, hasPlay, reason }: PlayGateParams,
): PlayGate {
  if (isSet) return OPEN;
  if (isSet === undefined || hasPlay === undefined) return UNKNOWN;
  if (hasPlay) return OPEN;

  return { ...OPEN, isBlocked: true, blockedReason: reason };
}
