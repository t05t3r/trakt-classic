import { writtenComments } from './_internal/writtenComments.ts';

// What the viewer wrote is module state, so a test setup clears it between specs.
export function resetWrittenComments(): void {
  writtenComments.reset();
}
