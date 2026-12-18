import { MailIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { EmailBlastDelivery } from "./data/EmailBlastDelivery";

export const EmailBlastDeliveryModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.EmailBlast,
    pageUrl: undefined,
    name: "email-blast-deliveries",
    model: EmailBlastDelivery,
    icon: MailIcon,
  });
