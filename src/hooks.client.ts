import { reloadForStaleChunk } from '#lib/features/errors/reloadForStaleChunk.ts';
import { GlobalEventBus } from '#lib/utils/events/GlobalEventBus.ts';
import { z } from 'zod';

GlobalEventBus.getInstance().register('vite:preloadError', reloadForStaleChunk);

// Zod otherwise probes for `eval`, which the CSP refuses and the browser reports.
// It probes at the first `z.object`, so no import of this file may build one.
z.config({ jitless: true });
