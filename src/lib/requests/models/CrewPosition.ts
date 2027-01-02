import { z } from 'zod';

export const crewPositionSchema = z.enum([
  'acting',
  'production',
  'art',
  'crew',
  'costume & make-up',
  'directing',
  'writing',
  'sound',
  'camera',
  'lighting',
  'visual effects',
  'editing',
  'creator',
  'created by',
  'self',
  'narrator',
  'unknown',
]);

export type CrewPosition = z.infer<typeof crewPositionSchema>;
