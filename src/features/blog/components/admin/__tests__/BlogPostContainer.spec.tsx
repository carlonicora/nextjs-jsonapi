import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { actionBarButtons } from "../../../../../contexts/__tests__/titleProbe";
import { BlogPostContainer } from "../BlogPostContainer";

vi.mock("../../../contexts/BlogPostContext", () => ({
  BlogPostProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
  useBlogPost: () => ({
    post: { id: "p1", title: "Prep situations", status: "draft", translations: [] },
    reload: vi.fn(),
  }),
}));

vi.mock("../BlogPostPublishButton", () => ({
  BlogPostPublishButton: () => <button type="button">publish</button>,
}));
vi.mock("../BlogPostDeleter", () => ({
  BlogPostDeleter: () => <button type="button">deleter</button>,
}));
vi.mock("../BlogPostTranslationPanel", () => ({ BlogPostTranslationPanel: () => null }));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../../core")>()),
  Modules: { BlogPost: { name: "blog", pageUrl: "/administration/blog" } },
}));

// The real page chrome needs the whole app shell; the stand-in renders each part of the title on its own.
vi.mock("../../../../../components", async () => {
  const { TitleProbe } = await import("../../../../../contexts/__tests__/titleProbe");
  return {
    RoundPageContainer: TitleProbe,
  };
});

describe("BlogPostContainer", () => {
  it("puts the publish and delete buttons in the row below the title", () => {
    render(<BlogPostContainer postId="p1" />);

    expect(actionBarButtons()).toEqual(["publish", "deleter"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });

  it("keeps the status badge beside the title, on a phone too", () => {
    render(<BlogPostContainer postId="p1" />);

    const badge = within(screen.getByTestId("element-suffix")).getByText("blog.status.draft");
    expect(badge.className).not.toContain("max-md:hidden");
    expect(within(screen.getByTestId("action-bar")).queryByText("blog.status.draft")).toBeNull();
  });
});
