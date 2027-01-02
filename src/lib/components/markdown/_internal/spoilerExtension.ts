import { type MarkedExtension, Tokenizer, type Tokens } from 'marked';
import { SPOILER_TAG } from './SPOILER_TAG.ts';

const TAG_AT_START = new RegExp(`^(?:${SPOILER_TAG.source})`, SPOILER_TAG.flags);

// An address or a title is not printed, so a tag in one would be lost.
function unlessTagged<T extends Tokens.Link | Tokens.Image>(link: T | undefined) {
  if (!link) return undefined;
  return SPOILER_TAG.test(`${link.href} ${link.title ?? ''}`) ? undefined : link;
}

/** Reads each spoiler tag as a token of its own, never as a link or in an address. */
export function spoilerExtension(): MarkedExtension {
  return {
    extensions: [
      {
        name: 'spoilerTag',
        level: 'inline',
        // Marked ends a text at each bracket, so only the first can open a tag,
        // which takes the spaces before it.
        start(src) {
          const start = src.slice(0, src.indexOf('[')).trimEnd().length;
          return TAG_AT_START.test(src.slice(start)) ? start : undefined;
        },
        tokenizer(src) {
          const tag = TAG_AT_START.exec(src)?.at(0);
          return tag ? { type: 'spoilerTag', raw: tag, text: tag } : undefined;
        },
      },
    ],
    tokenizer: {
      // A tag stays a tag after a backslash, which is then text.
      escape(src) {
        return TAG_AT_START.test(src.slice(1))
          ? undefined
          : Tokenizer.prototype.escape.call(this, src);
      },
      // A definition prints nothing, so one that holds a tag is read as text.
      def(src) {
        const def = Tokenizer.prototype.def.call(this, src);
        return def && SPOILER_TAG.test(def.raw) ? undefined : def;
      },
      link(src) {
        return unlessTagged(Tokenizer.prototype.link.call(this, src));
      },
      autolink(src) {
        return unlessTagged(Tokenizer.prototype.autolink.call(this, src));
      },
      url(src) {
        const link = Tokenizer.prototype.url.call(this, src);
        if (!link || !SPOILER_TAG.test(link.raw)) return link;

        const [address = ''] = link.raw.split(SPOILER_TAG, 1);
        return Tokenizer.prototype.url.call(this, address);
      },
    },
  };
}
