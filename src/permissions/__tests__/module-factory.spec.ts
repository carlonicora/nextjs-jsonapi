import { describe, expect, expectTypeOf, it } from "vitest";
import { AbstractApiData } from "../../core/abstracts/AbstractApiData";
import type { ApiRequestDataTypeInterface } from "../../core/interfaces/ApiRequestDataTypeInterface";
import { ReferralModule } from "../../features/referral/referral.module";
import type { ModuleFactory, ModuleWithPermissions } from "../types";

class Article extends AbstractApiData {
  createJsonApi() {
    return { data: { type: "articles", id: this.id, attributes: {} }, included: [] };
  }
}

// What an app's factory does: copy the definition through.
const factory: ModuleFactory = (params) =>
  ({ ...params, inclusions: params.inclusions ?? {} }) as ModuleWithPermissions;

describe("ModuleFactory", () => {
  it("types the model as the class that rehydrates the module's resources, and lets a module leave it out", () => {
    expectTypeOf<Parameters<ModuleFactory>[0]["model"]>().toEqualTypeOf<
      ApiRequestDataTypeInterface["model"] | undefined
    >();
  });

  it("declares a page or permission module with no model, and no cast", () => {
    const page = factory({ name: "asset-economics", pageUrl: "/asset-economics", moduleId: "m-1" });

    expect(page.name).toBe("asset-economics");
    expect(page.model).toBeUndefined();
  });

  it("declares the referrals module as a page and permission module, with no model", () => {
    expect(ReferralModule(factory).model).toBeUndefined();
  });

  it("declares a data module with its model", () => {
    expect(factory({ name: "articles", model: Article }).model).toBe(Article);
  });

  it("refuses a model that is not a model class", () => {
    // @ts-expect-error null is no model: leave `model` out instead.
    factory({ name: "x", model: null });
    // @ts-expect-error a plain object is no model class.
    factory({ name: "x", model: {} });
  });
});
