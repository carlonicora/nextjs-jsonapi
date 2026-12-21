import { MessageSquareIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { AssistantMessage } from "./data/AssistantMessage";

export const AssistantMessageModule = (factory: ModuleFactory) =>
  factory({
    pageUrl: "/assistant-messages",
    name: "assistant-messages",
    model: AssistantMessage,
    moduleId: CoreModuleId.Assistant,
    icon: MessageSquareIcon,
    inclusions: {
      lists: {
        types: [`references`, `citations`, `citations.source`, `citations.source.author`],
        fields: [
          createJsonApiInclusion("assistant-messages", [
            `role`,
            `content`,
            `position`,
            `suggestedQuestions`,
            `skillsUsed`,
            `inputTokens`,
            `outputTokens`,
            `messageType`,
            `references`,
            `citations`,
            `action`,
            `figureResults`,
          ]),
          createJsonApiInclusion("chunks", [`content`, `nodeId`, `nodeType`, `imagePath`, `source`]),
          createJsonApiInclusion("users", [`name`, `avatar`]),
        ],
      },
    },
  });
