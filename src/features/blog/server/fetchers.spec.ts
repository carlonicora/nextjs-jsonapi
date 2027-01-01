import { beforeAll, describe, expect, it, vi } from "vitest";
import { ModuleRegistry } from "../../../core/registry/ModuleRegistry";
import { ModuleFactory, ModuleWithPermissions } from "../../../permissions/types";
import { BlogPostModule } from "../BlogModules";
import { fetchPublicBlogPosts } from "./fetchers";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("../../../server/JsonApiServer", () => ({ ServerJsonApiGet: get }));

const moduleFactory: ModuleFactory = (params) =>
  ({
    pageUrl: params.pageUrl,
    name: params.name,
    model: params.model,
  }) as ModuleWithPermissions;

beforeAll(() => {
  ModuleRegistry.register("BlogPost", BlogPostModule(moduleFactory));
  get.mockResolvedValue({ ok: false });
});

describe("fetchPublicBlogPosts", () => {
  it("sends the category and the search text encoded once", async () => {
    await fetchPublicBlogPosts({ language: "it", categorySlug: "a&b", search: "Rossi & Figli" });
    expect(get.mock.calls[0][0].endpoint).toBe(
      "public/blog-posts?language=it&category=a%26b&search=Rossi%20%26%20Figli&page[size]=12",
    );
  });
});
