import { LibraryIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { HandbookSection } from "./data/HandbookSection";

/**
 * One top-level directory of the documentation tree. Like the thread message,
 * it has no `pageUrl` — a section has no page of its own; it is a heading on
 * the contents surface and nothing more.
 */
export const HandbookSectionModule = (factory: ModuleFactory) =>
  factory({
    moduleId: CoreModuleId.Handbook,
    name: "handbooksections",
    model: HandbookSection,
    icon: LibraryIcon,
    inclusions: {
      lists: {
        // `HandbookSectionService.findMany` is the ONLY read of this resource and
        // it limits to these fields, so the translated halves have to be here:
        // without them every section heading on the contents page and in the
        // reader's navigator would stay English however good the translation is.
        fields: [
          createJsonApiInclusion("handbooksections", [
            "key",
            "title",
            "displayTitle",
            "summary",
            "displaySummary",
            "order",
          ]),
        ],
      },
    },
  });
