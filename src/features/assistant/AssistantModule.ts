import { BotIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { Assistant } from "./data/Assistant";

export const AssistantModule = (factory: ModuleFactory) =>
  factory({
    pageUrl: "/assistants",
    name: "assistants",
    model: Assistant,
    moduleId: CoreModuleId.Assistant,
    icon: BotIcon,
    identifier: ["title"],
    inclusions: {
      lists: {
        fields: [createJsonApiInclusion("assistants", [`title`])],
      },
    },
  });
