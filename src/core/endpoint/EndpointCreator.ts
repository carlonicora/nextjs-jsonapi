import { FieldSelector } from "../fields/FieldSelector";
import { ApiRequestDataTypeInterface } from "../interfaces/ApiRequestDataTypeInterface";

export type EndpointQuery = {
  endpoint: ApiRequestDataTypeInterface | string;
  id?: string;
  childEndpoint?: ApiRequestDataTypeInterface | string;
  childId?: string;
  additionalParams?: { key: string; value: string | string[] }[];
};

function encodeQueryValue(value: string | string[]): string {
  return encodeURIComponent(String(value)).replace(/%2C/g, ",").replace(/%3A/g, ":");
}

export class EndpointCreator {
  private _endpoint: EndpointQuery;

  constructor(params: {
    endpoint: ApiRequestDataTypeInterface | string;
    id?: string;
    childEndpoint?: ApiRequestDataTypeInterface | string;
    childId?: string;
    additionalParams?: { key: string; value: string }[];
  }) {
    this._endpoint = {
      endpoint: params.endpoint,
      id: params.id,
      childEndpoint: params.childEndpoint,
      childId: params.childId,
      additionalParams: params.additionalParams ?? [],
    };
  }

  endpoint(value: ApiRequestDataTypeInterface | string): EndpointCreator {
    this._endpoint.endpoint = value;
    return this;
  }

  id(value: string): EndpointCreator {
    this._endpoint.id = value;
    return this;
  }

  childEndpoint(value: ApiRequestDataTypeInterface | string): EndpointCreator {
    this._endpoint.childEndpoint = value;
    return this;
  }

  childId(value: string): EndpointCreator {
    this._endpoint.childId = value;
    return this;
  }

  set additionalParams(value: { key: string; value: string }[]) {
    this._endpoint.additionalParams = value;
  }

  /** `value` is the raw text: `generate()` encodes it. */
  addAdditionalParam(key: string, value: string | string[]): EndpointCreator {
    if (!this._endpoint.additionalParams) this._endpoint.additionalParams = [];
    this._endpoint.additionalParams.push({ key, value });
    return this;
  }

  limitToType(selectors: string[]): this {
    this.addAdditionalParam(`include`, selectors.join(","));
    return this;
  }

  limitToFields(selectors: FieldSelector<any>[]): this {
    if (selectors.length === 0) return this;

    selectors.forEach((selector) => {
      const fieldString = selector.fields.join(",");
      this.addAdditionalParam(`fields[${selector.type}]`, fieldString);
    });

    return this;
  }

  /** Adds one `filter[<name>]=<value>` per entry of a list's filters; nothing when there are none. */
  addListFilter(filter?: Record<string, string>): this {
    Object.entries(filter ?? {}).forEach(([name, value]) => this.addAdditionalParam(`filter[${name}]`, value));
    return this;
  }

  generate(): string {
    let additionalParams = "";
    if (this._endpoint.additionalParams) {
      additionalParams = this._endpoint.additionalParams
        .map((param) => `${param.key}=${encodeQueryValue(param.value)}`)
        .join("&");
    }

    let response = ``;
    response += `${
      typeof this._endpoint.endpoint === "string" ? this._endpoint.endpoint : this._endpoint.endpoint.name
    }`;
    if (this._endpoint.id) response += `/${this._endpoint.id}`;
    if (this._endpoint.childEndpoint) {
      response += `/${
        typeof this._endpoint.childEndpoint === "string"
          ? this._endpoint.childEndpoint
          : this._endpoint.childEndpoint.name
      }`;
    }
    if (this._endpoint.childId) response += `/${this._endpoint.childId}`;
    if (additionalParams) response += `?${additionalParams}`;

    return response;
  }
}
