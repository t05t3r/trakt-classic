import { vi } from 'vitest';

// Spec files share a worker, and each needs its own module state and the global mocks applied anew.
vi.resetModules();
