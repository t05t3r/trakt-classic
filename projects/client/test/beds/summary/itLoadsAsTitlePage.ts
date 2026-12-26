import { expect, it } from 'vitest';

type TitlePageLoadProps = {
  load: unknown;
  // The `load` of the title's own page.
  titleLoad: unknown;
  ssr: boolean;
};

// Declares the case every route under a title shares.
export function itLoadsAsTitlePage(
  { load, titleLoad, ssr }: TitlePageLoadProps,
): void {
  it("should load as the title's own page does, never on the server", () => {
    expect(load).toBe(titleLoad);
    expect(ssr).toBe(false);
  });
}
