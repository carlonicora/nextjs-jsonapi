import { PlugZapIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { AiConnection } from "./data";

export const AiConnectionModule = (factory: ModuleFactory) =>
  factory({
    name: "ai-connections",
    // The administration route this entity is served at. `name` above stays the
    // API endpoint; this drives generateUrl / rewriteUrl / EditorSheet
    // navigation, so it must match the real Next.js route or RoundPageContainer
    // rewrites the URL to a 404 on the first tab change.
    pageUrl: "/administration/ai-connections",
    model: AiConnection,
    moduleId: CoreModuleId.AiConnection,
    icon: PlugZapIcon,
  });
