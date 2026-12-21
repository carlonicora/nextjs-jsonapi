import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockApiData, createMockModule } from "../../testing";
import { useDataListRetriever } from "../useDataListRetriever";

describe("useDataListRetriever error state", () => {
  const mockModule = createMockModule({ name: "articles" });
  const row = createMockApiData({ type: "articles", id: "1", attributes: { title: "One" } });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sets the error when the load fails, and still logs it", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("server down");
    const retriever = vi.fn().mockRejectedValue(failure);

    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));

    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.error).toBe(failure);
    expect(consoleError).toHaveBeenCalled();
  });

  it("has no error after a successful load", async () => {
    const retriever = vi.fn().mockResolvedValue([row]);

    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));

    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.error).toBeUndefined();
  });

  it("clears the error when a refresh succeeds", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const retriever = vi.fn().mockRejectedValueOnce(new Error("server down")).mockResolvedValue([row]);

    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(result.current.error).toBeDefined());

    await act(async () => {
      await result.current.refresh();
    });

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(result.current.error).toBeUndefined();
  });

  it("clears the error when a sort change succeeds", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const retriever = vi.fn().mockRejectedValueOnce(new Error("server down")).mockResolvedValue([row]);

    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(result.current.error).toBeDefined());

    act(() => {
      result.current.setSort?.("-title");
    });

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(result.current.error).toBeUndefined();
  });

  it("sets the error again when the retry fails too", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const second = new Error("still down");
    const retriever = vi.fn().mockRejectedValueOnce(new Error("server down")).mockRejectedValueOnce(second);

    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(result.current.error).toBeDefined());

    await act(async () => {
      await result.current.refresh();
    });

    await waitFor(() => expect(result.current.error).toBe(second));
  });
});
