import { z } from 'zod';

export const CommentLanguageSchema = z.enum([
  'all',
  'ar',
  'zh',
  'en',
  'fr',
  'de',
  'id',
  'it',
  'ja',
  'pl',
  'pt',
  'es',
  'tr',
]);
export type CommentLanguage = z.infer<typeof CommentLanguageSchema>;
