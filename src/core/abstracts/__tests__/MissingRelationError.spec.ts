import { describe, expect, it } from "vitest";
import { isMissingRelationError, MissingRelationError, optionalRelation } from "..";

describe("MissingRelationError", () => {
  it("is an Error that says what is missing", () => {
    const error = new MissingRelationError("order account");

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("MissingRelationError");
    expect(error.message).toBe("JsonApi error: order account is missing");
  });
});

describe("isMissingRelationError", () => {
  it("is true for a MissingRelationError", () => {
    expect(isMissingRelationError(new MissingRelationError("order account"))).toBe(true);
  });

  it("is true for an error of the same name from another bundle", () => {
    const error = new Error("JsonApi error: x is missing");
    error.name = "MissingRelationError";

    expect(isMissingRelationError(error)).toBe(true);
  });

  it("is false for anything else", () => {
    expect(isMissingRelationError(new Error("JsonApi error: x is missing"))).toBe(false);
    expect(isMissingRelationError("MissingRelationError")).toBe(false);
    expect(isMissingRelationError(undefined)).toBe(false);
  });
});

describe("optionalRelation", () => {
  it("returns the value read", () => {
    expect(optionalRelation(() => "Rossi")).toBe("Rossi");
  });

  it("returns undefined when the relationship is missing", () => {
    expect(
      optionalRelation(() => {
        throw new MissingRelationError("order account");
      }),
    ).toBeUndefined();
  });

  it("rethrows any other error, whatever its text", () => {
    const error = new Error("JsonApi error: x is missing");

    expect(() =>
      optionalRelation(() => {
        throw error;
      }),
    ).toThrow(error);
  });
});
