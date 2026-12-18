import { SendIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { EmailBlast } from "./data/EmailBlast";

export const EmailBlastModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.EmailBlast,
    pageUrl: "/administration/email-blasts",
    name: "email-blasts",
    model: EmailBlast,
    icon: SendIcon,
    inclusions: {
      lists: {
        fields: [
          createJsonApiInclusion("email-blasts", [
            "subject",
            "purpose",
            "status",
            "sentAt",
            "recipientCount",
            "sentCount",
            "failedCount",
            "unsubscribedCount",
          ]),
        ],
      },
    },
  });
