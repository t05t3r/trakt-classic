export type BoldSegment = Readonly<{ text: string; bold: boolean }>;

export function splitBold(message: string): ReadonlyArray<BoldSegment> {
  return message
    .split(/(<b>.*?<\/b>)/g)
    .filter((segment) => segment !== '')
    .map((segment) => ({
      text: segment.replace(/<\/?b>/g, ''),
      bold: segment.startsWith('<b>'),
    }));
}
