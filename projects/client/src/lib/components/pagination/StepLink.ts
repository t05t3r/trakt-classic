import type { Pathname } from '$app/types';

// A null href is a disabled side that keeps its label.
export type StepLink = { href: Pathname | null; label: string };
