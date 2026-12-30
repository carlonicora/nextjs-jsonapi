import { isMissingRelationError } from "./MissingRelationError";

/**
 * Reads a relationship a model may not have. A mandatory relationship's getter throws a `MissingRelationError` when
 * the response did not carry it; a list then shows an empty cell instead of failing. Any other error is rethrown.
 */
export function optionalRelation<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch (error) {
    if (isMissingRelationError(error)) return undefined;
    throw error;
  }
}
