import { ShieldCheckIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { AssistantAction } from "./data/AssistantAction";

export const AssistantActionModule = (factory: ModuleFactory) =>
  factory({
    pageUrl: "/assistant-actions",
    name: "assistant-actions",
    model: AssistantAction,
    identifier: ["summary"],
    moduleId: CoreModuleId.Assistant,
    icon: ShieldCheckIcon,
  });
