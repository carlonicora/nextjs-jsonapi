import { MailIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { EmailAutomation } from "./data/EmailAutomation";

export const EmailAutomationModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.EmailAutomation,
    pageUrl: "/administration/email-automations",
    name: "email-automations",
    model: EmailAutomation,
    icon: MailIcon,
    inclusions: {
      lists: {
        fields: [
          createJsonApiInclusion("email-automations", [
            "name",
            "purpose",
            "trigger",
            "exitTrigger",
            "replyTo",
            "isActive",
            "stepCount",
            "activeCount",
            "completedCount",
            "unsubscribedCount",
          ]),
        ],
      },
    },
  });
