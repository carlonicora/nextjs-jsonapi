import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePageUrlGenerator } from "../usePageUrlGenerator";

describe("usePageUrlGenerator additional parameters", () => {
  it("appends an array value once per element", () => {
    const { result } = renderHook(() => usePageUrlGenerator());
    expect(result.current({ page: "/accounts", additionalParameters: { k: ["a", "b"], s: "x" } })).toBe(
      "/accounts?k=a&k=b&s=x",
    );
  });

  it("appends a single string value once, as before", () => {
    const { result } = renderHook(() => usePageUrlGenerator());
    expect(result.current({ page: "/accounts", id: "1", additionalParameters: { section: "value", empty: "" } })).toBe(
      "/accounts/1?section=value",
    );
  });
});
