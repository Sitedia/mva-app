/**
 * The error codes of the contract, with their HTTP status and their English message. A client writes its own text
 * from the code and the parameters (API-47). A code is never renamed and never reused.
 */

export type ErrorDefinition = {
  code: string;
  status: number;
  message: string;
};

export const ERROR_CODES = {
  VALIDATION_FAILED: { code: 'VALIDATION_FAILED', status: 400, message: 'The request is invalid.' },
  MALFORMED_REQUEST: { code: 'MALFORMED_REQUEST', status: 400, message: 'The body is not JSON.' },
  UNAUTHORIZED: { code: 'UNAUTHORIZED', status: 401, message: 'The key is missing or wrong.' },
  FORBIDDEN: { code: 'FORBIDDEN', status: 403, message: 'This client is not accepted.' },
  PATH_NOT_FOUND: {
    code: 'PATH_NOT_FOUND',
    status: 404,
    message: 'The path matches no operation.',
  },
  METHOD_NOT_ALLOWED: {
    code: 'METHOD_NOT_ALLOWED',
    status: 405,
    message: 'The method is not allowed.',
  },
  PAYLOAD_TOO_LARGE: { code: 'PAYLOAD_TOO_LARGE', status: 413, message: 'The body is too large.' },
  INTERNAL_ERROR: { code: 'INTERNAL_ERROR', status: 500, message: 'An unexpected error occurred.' },

  ARTICLE_NOT_FOUND: {
    code: 'ARTICLE_NOT_FOUND',
    status: 404,
    message: 'The article does not exist.',
  },
  ARTICLE_FORMAT_UNSUPPORTED: {
    code: 'ARTICLE_FORMAT_UNSUPPORTED',
    status: 400,
    message: 'The format of the publication is not supported.',
  },
  ARTICLE_REMOVAL_LIMIT_EXCEEDED: {
    code: 'ARTICLE_REMOVAL_LIMIT_EXCEEDED',
    status: 409,
    message: 'The publication would remove too many articles; send it with force.',
  },

  SHOWROOM_NOT_FOUND: {
    code: 'SHOWROOM_NOT_FOUND',
    status: 404,
    message: 'The showroom does not exist.',
  },
  ROADTRIP_NOT_FOUND: {
    code: 'ROADTRIP_NOT_FOUND',
    status: 404,
    message: 'The road trip does not exist.',
  },
  PHOTO_NOT_FOUND: {
    code: 'PHOTO_NOT_FOUND',
    status: 404,
    message: 'The photo does not exist.',
  },
  TRAVEL_REMOVAL_LIMIT_EXCEEDED: {
    code: 'TRAVEL_REMOVAL_LIMIT_EXCEEDED',
    status: 409,
    message: 'The publication would remove too many photos; send it with force.',
  },
  TESTIMONY_TOPIC_NOT_FOUND: {
    code: 'TESTIMONY_TOPIC_NOT_FOUND',
    status: 404,
    message: 'The sheet of testimonies does not exist.',
  },
  TESTIMONY_REMOVAL_LIMIT_EXCEEDED: {
    code: 'TESTIMONY_REMOVAL_LIMIT_EXCEEDED',
    status: 409,
    message: 'The publication would remove too many sheets of testimonies; send it with force.',
  },
  DOCUMENT_NOT_FOUND: {
    code: 'DOCUMENT_NOT_FOUND',
    status: 404,
    message: 'The document does not exist.',
  },
  DOCUMENT_REMOVAL_LIMIT_EXCEEDED: {
    code: 'DOCUMENT_REMOVAL_LIMIT_EXCEEDED',
    status: 409,
    message: 'The publication would remove too many documents; send it with force.',
  },

  TRANSLATION_NOT_FOUND: {
    code: 'TRANSLATION_NOT_FOUND',
    status: 404,
    message: 'The translated sheet does not exist.',
  },
  TRANSLATION_FORMAT_UNSUPPORTED: {
    code: 'TRANSLATION_FORMAT_UNSUPPORTED',
    status: 400,
    message: 'The format of the translations is not supported.',
  },
  TRANSLATION_REMOVAL_LIMIT_EXCEEDED: {
    code: 'TRANSLATION_REMOVAL_LIMIT_EXCEEDED',
    status: 409,
    message: 'The publication would remove too many translated sheets; send it with force.',
  },

  READER_SIGN_IN_REQUIRED: {
    code: 'READER_SIGN_IN_REQUIRED',
    status: 429,
    message: 'The daily quota of a visitor is reached; an account lifts it.',
  },
  READER_QUOTA_EXCEEDED: {
    code: 'READER_QUOTA_EXCEEDED',
    status: 429,
    message: 'The daily quota of the reader is reached.',
  },
  READER_SESSION_INVALID: {
    code: 'READER_SESSION_INVALID',
    status: 401,
    message: 'The session of the reader is invalid.',
  },
  READER_EMAIL_DOMAIN_BLOCKED: {
    code: 'READER_EMAIL_DOMAIN_BLOCKED',
    status: 403,
    message: 'The domain of the email address is not accepted.',
  },

  CONVERSATION_CEILING_REACHED: {
    code: 'CONVERSATION_CEILING_REACHED',
    status: 429,
    message: 'The chat has reached its daily ceiling.',
  },
  CONVERSATION_MODEL_QUOTA_EXCEEDED: {
    code: 'CONVERSATION_MODEL_QUOTA_EXCEEDED',
    status: 503,
    message: 'The model refused the question for its quota.',
  },
  CONVERSATION_MODEL_UNAVAILABLE: {
    code: 'CONVERSATION_MODEL_UNAVAILABLE',
    status: 503,
    message: 'The model could not answer.',
  },
  // CONF-08, DEC-160: one error for an answer refused for personal data (DEC-288), without any detail.
  CONVERSATION_ANSWER_REFUSED: {
    code: 'CONVERSATION_ANSWER_REFUSED',
    status: 500,
    message: 'The answer could not be given.',
  },

  QUESTION_PERSONAL_DATA: {
    code: 'QUESTION_PERSONAL_DATA',
    status: 400,
    message: 'The question holds personal data.',
  },
  QUESTION_OFF_TOPIC: {
    code: 'QUESTION_OFF_TOPIC',
    status: 422,
    message: 'The question is not about sleeping and travelling in a car.',
  },

  VISIT_RATE_LIMITED: {
    code: 'VISIT_RATE_LIMITED',
    status: 429,
    message: 'Too many measures from this address; try again in a minute.',
  },
  CONTACT_RATE_LIMITED: {
    code: 'CONTACT_RATE_LIMITED',
    status: 429,
    message: 'Too many contact messages from this address; try again later.',
  },
} as const satisfies Record<string, ErrorDefinition>;
