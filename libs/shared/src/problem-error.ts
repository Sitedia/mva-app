/**
 * The error that an operation throws, and the RFC 9457 problem that it becomes (SEC-25, CODE-06).
 */
import type { ErrorDefinition } from './error-codes';

export type Violation = {
  path: string;
  message: string;
};

export type Problem = {
  type: string;
  status: number;
  code: string;
  detail: string;
  parameters?: Record<string, unknown>;
  violations?: Violation[];
};

export class ProblemError extends Error {
  readonly definition: ErrorDefinition;
  readonly parameters: Record<string, unknown>;
  readonly violations: Violation[];

  constructor(
    definition: ErrorDefinition,
    parameters: Record<string, unknown> = {},
    violations: Violation[] = [],
  ) {
    super(definition.message);
    this.name = 'ProblemError';
    this.definition = definition;
    this.parameters = parameters;
    this.violations = violations;
  }
}

export function toProblem(error: ProblemError): Problem {
  const problem: Problem = {
    type: `urn:mva:problem:${error.definition.code.toLowerCase().replaceAll('_', '-')}`,
    status: error.definition.status,
    code: error.definition.code,
    detail: error.definition.message,
  };
  if (Object.keys(error.parameters).length > 0) problem.parameters = error.parameters;
  if (error.violations.length > 0) problem.violations = error.violations;
  return problem;
}
