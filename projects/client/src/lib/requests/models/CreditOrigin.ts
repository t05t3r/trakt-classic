import type { PersonOrigin } from './PersonOrigin.ts';

// The title and the Department a link to a person starts from.
export type CreditOrigin = PersonOrigin & Readonly<{ department: string }>;
