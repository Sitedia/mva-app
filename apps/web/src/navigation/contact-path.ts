/**
 * The address of the contact page (CONT-02, DEC-380), with the subject that the page it is opened from chooses. The
 * question of a reader never goes in the address: it waits in the storage of the tab (CONT-05).
 */
import { CONTACT_SUBJECTS, type ContactSubject, type Language } from '@mva/shared';
import { staticPathOf } from '@/languages/language-paths';

export function contactPath(language: Language, subject: ContactSubject): string {
  return `${staticPathOf(language, 'contact')}?sujet=${subject}`;
}

/** The subject of the address of the contact page; empty without one, or for an unknown one: the reader chooses. */
export function subjectOf(search: string): ContactSubject | '' {
  const asked = new URLSearchParams(search).get('sujet');
  return CONTACT_SUBJECTS.find(subject => subject === asked) ?? '';
}

/** CONT-05: the key of the question to Léo that the contact form copies into its message. */
export const QUESTION_KEY = 'mva.contact.question';
