const REDUCED_MOTION = /@media \(prefers-reduced-motion: reduce\) \{([^}]*)\}/;

const readTokens = (css: string) =>
  Object.fromEntries(
    Array.from(css.matchAll(/(--[\w-]+):\s*([^;]+);/g), ([, name, value]) => [name, value]),
  );

// Every custom property a stylesheet's text declares, outside and inside its reduced motion block.
export const readMotionTokens = (css: string) => ({
  motion: readTokens(css.replace(REDUCED_MOTION, '')),
  reduced: readTokens(css.match(REDUCED_MOTION)?.at(1) ?? ''),
});
