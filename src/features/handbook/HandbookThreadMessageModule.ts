import { MessageCircleQuestionIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { HandbookThreadMessage } from "./data/HandbookThreadMessage";

/**
 * One turn of a handbook conversation. Like the thread, it has no `pageUrl` —
 * a message is only ever read as part of its thread.
 */
export const HandbookThreadMessageModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.Handbook,
    name: "handbookthreadmessages",
    model: HandbookThreadMessage,
    icon: MessageCircleQuestionIcon,
    inclusions: {
      lists: {
        fields: [createJsonApiInclusion("handbookthreadmessages", ["role", "content", "position", "sources"])],
      },
    },
  });
