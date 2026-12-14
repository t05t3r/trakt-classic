import { SILO_HIDE_URL } from '$mocks/data/recommendations/SILO_HIDE_URL.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';

// The hide of Silo as `recordWrites` and `captureRequests` list it.
export const SILO_HIDE_WRITE = toRequestLabel('DELETE', SILO_HIDE_URL);
