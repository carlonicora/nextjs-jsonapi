import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DataListRetriever } from "../../hooks";
import { ContentTableSearch } from "./ContentTableSearch";

function makeData() {
  const search = vi.fn().mockResolvedValue(undefined);
  return { data: { search } as unknown as DataListRetriever<any>, search };
}

const input = () => screen.getByTestId<HTMLInputElement>("content-table-search-input");

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

const open = async () => {
  fireEvent.click(screen.getByTestId("content-table-search-trigger"));
  await wait(50);
};

const type = (value: string) => fireEvent.change(input(), { target: { value } });

describe("ContentTableSearch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("without term: searches once, 500 ms after the last key", async () => {
    const { data, search } = makeData();
    render(<ContentTableSearch data={data} />);
    await open();

    type("abc");
    await wait(499);
    expect(search).not.toHaveBeenCalled();

    await wait(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith("abc");

    await wait(1000);
    expect(search).toHaveBeenCalledTimes(1);
  });

  it("without term: mounts collapsed, and a re-render keeps the typed text", async () => {
    const { data, search } = makeData();
    const { rerender } = render(<ContentTableSearch data={data} />);
    await wait(1000);
    expect(screen.queryByTestId("content-table-search-input")).not.toBeInTheDocument();
    expect(search).not.toHaveBeenCalled();

    await open();
    type("abc");
    await wait(500);
    rerender(<ContentTableSearch data={data} />);

    expect(input().value).toBe("abc");
  });

  it("a different term replaces the box's text without a search", async () => {
    const { data, search } = makeData();
    const { rerender } = render(<ContentTableSearch data={data} />);
    await open();
    type("abcd");
    await wait(500);
    expect(search).toHaveBeenCalledTimes(1);

    rerender(<ContentTableSearch data={data} term="abc" />);

    expect(input().value).toBe("abc");
    await wait(500);
    expect(search).toHaveBeenCalledTimes(1);
  });

  it("a different term keeps text typed since the last search, which is still searched", async () => {
    const { data, search } = makeData();
    const { rerender } = render(<ContentTableSearch data={data} term="" />);
    await open();
    type("ro");
    await wait(500);
    rerender(<ContentTableSearch data={data} term="ro" />);
    type("roof");
    await wait(200);
    // The load of "ro" failed.
    rerender(<ContentTableSearch data={data} term="" />);

    expect(input().value).toBe("roof");
    await wait(300);
    expect(search).toHaveBeenCalledTimes(2);
    expect(search).toHaveBeenLastCalledWith("roof");
  });

  it("a term expands a collapsed box", async () => {
    const { data, search } = makeData();
    const { rerender } = render(<ContentTableSearch data={data} term="" />);
    expect(screen.queryByTestId("content-table-search-input")).not.toBeInTheDocument();

    rerender(<ContentTableSearch data={data} term="abc" />);

    expect(input().value).toBe("abc");
    await wait(500);
    expect(search).not.toHaveBeenCalled();
  });

  it("an empty term empties the box without a search, and the same text can be searched again", async () => {
    const { data, search } = makeData();
    const { rerender } = render(<ContentTableSearch data={data} />);
    await open();
    type("abc");
    await wait(500);
    rerender(<ContentTableSearch data={data} term="abc" />);

    rerender(<ContentTableSearch data={data} term="" />);
    expect(input().value).toBe("");
    await wait(500);
    expect(search).toHaveBeenCalledTimes(1);

    type("abc");
    await wait(500);
    expect(search).toHaveBeenCalledTimes(2);
    expect(search).toHaveBeenLastCalledWith("abc");
  });
});
