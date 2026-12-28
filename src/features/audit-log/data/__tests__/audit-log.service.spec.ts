import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { AbstractService } from "../../../../core/abstracts/AbstractService";
import { ApiRequestDataTypeInterface } from "../../../../core/interfaces/ApiRequestDataTypeInterface";
import { ModuleRegistry } from "../../../../core/registry/ModuleRegistry";
import { AuditLog } from "../audit-log";
import { AuditLogService } from "../audit-log.service";

// The registry is shared by the files of a worker, hence the register-if-absent guard.
beforeAll(() => {
  try {
    ModuleRegistry.get("AuditLog" as any);
  } catch {
    ModuleRegistry.register("AuditLog", { name: "audit-logs", model: AuditLog } as ApiRequestDataTypeInterface);
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("AuditLogService.findActivityByEntity", () => {
  const spyOnCall = () => vi.spyOn(AbstractService as any, "callApi").mockResolvedValue([]);

  it("asks for a page and hands over the next ref", async () => {
    const callApi = spyOnCall();
    const next = {};

    await AuditLogService.findActivityByEntity({ entityType: "Thing", entityId: "t1", next });

    const call = callApi.mock.calls[0][0] as { endpoint: string; next: unknown };
    expect(call.endpoint).toMatch(/audit-logs\/activity\/Thing\/t1$/);
    expect(call.next).toBe(next);
  });

  it("asks for the whole history with fetchAll", async () => {
    const callApi = spyOnCall();

    await AuditLogService.findActivityByEntity({ entityType: "Thing", entityId: "t1", fetchAll: true });

    expect((callApi.mock.calls[0][0] as { endpoint: string }).endpoint).toContain("fetchAll=true");
  });
});
