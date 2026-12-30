/** A text that the site shows as it is, its paragraphs apart by an empty line: no Markdown, no HTML. */
import { z } from 'zod';

export const plainText = z
  .string()
  .regex(/^[^*_`#<>[\]|]*$/, 'The text is plain, without Markdown.');
