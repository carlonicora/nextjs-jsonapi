import { FieldSelector } from "../fields/FieldSelector";
import { ApiDataInterface } from "./ApiDataInterface";

export type ApiRequestDataTypeInterface = {
  name: string;
  cache?: string;
  inclusions?: Record<
    string,
    {
      types?: string[];
      fields?: FieldSelector<any>[];
      include?: string[];
    }
  >;
  model: new () => ApiDataInterface;
};
