import { MailIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { EmailAutomationStep } from "./data/EmailAutomationStep";

export const EmailAutomationStepModule = (factory: ModuleFactory) =>
  factory({
    pageUrl: undefined,
    name: "email-automation-steps",
    model: EmailAutomationStep,
    moduleId: CoreModuleId.EmailAutomation,
    icon: MailIcon,
  });
