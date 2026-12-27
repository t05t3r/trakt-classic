import { Marked } from 'marked';
import { MARKED_OPTIONS } from '../MARKED_OPTIONS.ts';
import { spoilerExtension } from './spoilerExtension.ts';

export const MARKED = new Marked(
  MARKED_OPTIONS,
  spoilerExtension(),
);
