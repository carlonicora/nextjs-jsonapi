import { CoreModuleId, ModuleFactory } from "../../permissions";
import { AuditLog } from "./data";

export const AuditLogModule = (factory: ModuleFactory) =>
  factory({
    name: "audit-logs",
    pageUrl: "/audit-logs",
    model: AuditLog,
    moduleId: CoreModuleId.Audit,
  });
