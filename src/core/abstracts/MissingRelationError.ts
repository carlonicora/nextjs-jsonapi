/** A mandatory relationship the response did not carry. */
export class MissingRelationError extends Error {
  constructor(what: string) {
    super(`JsonApi error: ${what} is missing`);
    this.name = "MissingRelationError";
  }
}

/** Recognised by `name`, not by `instanceof`: each bundle of this package has its own copy of the class. */
export function isMissingRelationError(error: unknown): boolean {
  return error instanceof Error && error.name === "MissingRelationError";
}
