import { Schema, SchemaIssue } from 'effect';

/** One decode problem: `path` like `stats.pet_array[2]` ("" = the whole value). */
export const Issue = Schema.Struct({
  path: Schema.String,
  message: Schema.String,
});
export type Issue = typeof Issue.Type;

/** Decode options for user data: report every problem, with the offending value (shortened). */
export const decodeOptions = { errors: 'all', reportInput: true } as const;

const formatter = SchemaIssue.makeFormatterStandardSchemaV1();

const formatPath = (
  path: readonly (PropertyKey | { readonly key: PropertyKey })[] = [],
): string =>
  path
    .map((segment) => (typeof segment === 'object' ? segment.key : segment))
    .reduce<string>((acc, key) => {
      if (typeof key === 'number') return `${acc}[${String(key)}]`;
      return acc === '' ? String(key) : `${acc}.${String(key)}`;
    }, '');

/** Longest issue message; the offending value Effect quotes in it is cut to fit. */
const MAX_MESSAGE = 120;

export const capLength = (message: string): string =>
  message.length > MAX_MESSAGE
    ? `${message.slice(0, MAX_MESSAGE - 1)}…`
    : message;

export const toIssues = (error: Schema.SchemaError): Issue[] =>
  formatter(error.issue).issues.map((issue) => ({
    path: formatPath(issue.path),
    message: capLength(issue.message),
  }));

const MAX_LISTED = 10;

/** A short multi-line message: the heading, then up to 10 issues. */
export const describeIssues = (
  heading: string,
  issues: readonly Issue[],
): string =>
  [
    heading,
    ...issues
      .slice(0, MAX_LISTED)
      .map(
        ({ path, message }) => `- ${path === '' ? '' : `${path}: `}${message}`,
      ),
    ...(issues.length > MAX_LISTED
      ? [`- ...and ${String(issues.length - MAX_LISTED)} more`]
      : []),
  ].join('\n');
