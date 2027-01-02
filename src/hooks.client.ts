import { reloadForStaleChunk } from '#lib/features/errors/reloadForStaleChunk.ts';
import { GlobalEventBus } from '#lib/utils/events/GlobalEventBus.ts';

GlobalEventBus.getInstance().register('vite:preloadError', reloadForStaleChunk);
