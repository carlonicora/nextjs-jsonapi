import { FileTextIcon } from "lucide-react";
import { createJsonApiInclusion } from "../../core";
import { CoreModuleId, ModuleFactory } from "../../permissions";
import { Chunk } from "./data/Chunk";

export const ChunkModule = (factory: ModuleFactory) =>
  factory({
    pageUrl: "/chunks",
    name: "chunks",
    model: Chunk,
    moduleId: CoreModuleId.Chunk,
    icon: FileTextIcon,
    inclusions: {
      lists: {
        fields: [createJsonApiInclusion<Chunk>("chunks", ["content", "nodeId", "nodeType", "imagePath", "source"])],
      },
    },
  });
