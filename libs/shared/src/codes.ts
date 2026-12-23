/**
 * The schema of a code of the corpus: an article, a node, an image name, a community report. A code becomes the ID
 * of a document or the name of an object, so it's always kebab case (SEC-17).
 */
import { z } from 'zod';

export const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const kebabCode = z.string().min(2).max(120).regex(KEBAB_CASE);
