export function follows(first: Node, second: Node): boolean {
  return (first.compareDocumentPosition(second) &
    Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
}
