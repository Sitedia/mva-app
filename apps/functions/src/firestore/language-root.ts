/**
 * DEC-303: where a language of the whole site is stored. French lives at the root of Firestore; another language lives
 * under `languages/<language>/`, with the same collection names and the same document ids.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { ContentLanguage } from '@mva/shared';

export function languageRoot(language: ContentLanguage) {
  return language === 'fr' ? getFirestore() : getFirestore().collection('languages').doc(language);
}
