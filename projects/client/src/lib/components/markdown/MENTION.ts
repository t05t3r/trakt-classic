/** An `@` and the name after it, but not inside a word. */
export const MENTION = /(?<![\p{L}\p{N}_])@[\p{L}\p{N}_-]+/u;
