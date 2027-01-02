import type { ResolvedPathname } from '$app/types';

// A null href is a disabled side that keeps its label.
export type StepLink = { href: ResolvedPathname | null; label: string };
