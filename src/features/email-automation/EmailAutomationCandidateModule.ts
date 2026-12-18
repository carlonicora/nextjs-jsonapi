import { UserPlusIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { EmailAutomationCandidate } from "./data/EmailAutomationCandidate";

export const EmailAutomationCandidateModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.EmailAutomation,
    pageUrl: undefined,
    name: "email-automation-candidates",
    model: EmailAutomationCandidate,
    icon: UserPlusIcon,
  });
