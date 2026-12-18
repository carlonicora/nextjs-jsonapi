import { UsersIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { EmailBlastAudience } from "./data/EmailBlastAudience";

export const EmailBlastAudienceModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.EmailBlast,
    pageUrl: undefined,
    name: "email-blast-audiences",
    model: EmailBlastAudience,
    icon: UsersIcon,
  });
