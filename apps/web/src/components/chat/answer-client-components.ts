/**
 * The client components that an answer of the chat uses: the answer is rendered by a Server Action, which may only use
 * the client components in the manifest of the page that calls it. The layout imports this module, so that every page
 * holds them (DEC-280, DEC-333): the whole answer, rather than a list of its parts, which missed the icon of a product
 * (2026-12-14, « Could not find the module … OpenInNew … in the React Client Manifest »).
 */
import '@/components/chat/conversation-answer';
