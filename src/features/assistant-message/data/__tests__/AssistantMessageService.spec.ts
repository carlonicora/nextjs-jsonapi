import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { AbstractService } from "../../../../core/abstracts/AbstractService";
import { ApiRequestDataTypeInterface } from "../../../../core/interfaces/ApiRequestDataTypeInterface";
import { ModuleRegistry } from "../../../../core/registry/ModuleRegistry";
import { Assistant } from "../../../assistant/data/Assistant";
import { AssistantMessage } from "../AssistantMessage";
import { AssistantMessageService } from "../AssistantMessageService";

// ModuleRegistry is backed by a globalThis symbol shared across test files in a
// worker, hence the register-if-absent guard (same idiom as SkillService.spec.ts).
const registerIfAbsent = (key: string, module: ApiRequestDataTypeInterface) => {
  try {
    ModuleRegistry.get(key as any);
  } catch {
    ModuleRegistry.register(key, module);
  }
};

beforeAll(() => {
  registerIfAbsent("Assistant", { name: "assistants", model: Assistant } as any);
  registerIfAbsent("AssistantMessage", { name: "assistant-messages", model: AssistantMessage } as any);
});

type CallApiParams = { method: string; endpoint: string; next?: unknown };
const callApi = () => vi.spyOn(AbstractService as any, "callApi");
const firstCall = (spy: ReturnType<typeof callApi>): CallApiParams => spy.mock.calls[0][0] as CallApiParams;

describe("AssistantMessageService.findByAssistant", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("reads the newest page first and passes the next ref", async () => {
    const spy = callApi().mockResolvedValue([]);
    const next = {};

    await AssistantMessageService.findByAssistant({ assistantId: "a1", next });

    const call = firstCall(spy);
    expect(call.method).toBe("GET");
    expect(call.endpoint.split("?")[0]).toBe("assistants/a1/assistant-messages");
    expect(call.endpoint).toContain("sort=-position");
    expect(call.endpoint).not.toContain("page[offset]");
    expect(call.next).toBe(next);
  });

  it("reads an older page from the given offset", async () => {
    const spy = callApi().mockResolvedValue([]);

    await AssistantMessageService.findByAssistant({ assistantId: "a1", offset: 25 });

    const call = firstCall(spy);
    expect(call.endpoint).toContain("sort=-position");
    expect(call.endpoint).toContain("page[offset]=25");
  });
});
