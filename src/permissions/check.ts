import { Action, ModuleWithPermissions, PermissionModule, PermissionUser } from "./types";

/**
 * Check if a user has permission to perform an action on a module.
 *
 * A boolean value answers directly. A string value is a scoped path ("workOrder.assignedTo"), or
 * several joined by `|`: with no record it allows; with a record it allows when any alternative
 * resolves to the user, first through the record's JSON:API relationship names, then through its
 * getters (see `checkScopedValue`).
 *
 * @param module - The module to check permissions for
 * @param action - The action to check (read, create, update, delete)
 * @param user - The user with their modules and permissions
 * @param data - Optional record (model, dehydrated data or raw resource) for path-based permission checks
 */
export function checkPermissions<T extends PermissionUser>(params: {
  module: ModuleWithPermissions;
  action: Action;
  user: T;
  data?: any;
}): boolean {
  const selectedModule = params.user.modules.find((module: PermissionModule) => module.id === params.module.moduleId);

  if (!selectedModule) return false;
  const permissionConfig = selectedModule.permissions[params.action];

  if (!permissionConfig) return false;
  if (typeof permissionConfig === "boolean") return permissionConfig as boolean;

  if (!params.data) return true;

  return checkScopedValue(permissionConfig, params.data, params.user.id);
}

/**
 * Check permissions from server context where user object is not fully available.
 *
 * Same rules as `checkPermissions`: a scoped path is resolved first through the record's JSON:API
 * relationship names, then through its getters.
 *
 * @param module - The module to check permissions for
 * @param action - The action to check
 * @param userId - The user's ID
 * @param selectedModule - The selected module with its permissions
 * @param data - Optional record (model, dehydrated data or raw resource) for path-based permission checks
 */
export function checkPermissionsFromServer(params: {
  module: ModuleWithPermissions;
  action: Action;
  userId: string;
  selectedModule?: PermissionModule;
  data?: any;
}): boolean {
  if (!params.selectedModule) return false;
  const permissionConfig = params.selectedModule.permissions[params.action];

  if (!permissionConfig) return false;
  if (typeof permissionConfig === "boolean") return permissionConfig as boolean;

  if (!params.data) return true;

  return checkScopedValue(permissionConfig, params.data, params.userId);
}

/**
 * Resolve a path against a record through its getters and own properties only: the fallback walk of
 * the scoped check, kept as a public helper. `checkPermissions` tries the record's JSON:API
 * relationship names before this walk.
 *
 * @returns true when the value at the end of the path is the user (its id, or any item's id); a
 *   getter that throws counts as false and never escapes
 */
export function getValueFromPath(obj: any, path: string, userId: string): boolean {
  return safe(() => walkGetters(obj, path.split("."), 0, userId));
}

/**
 * The string branch of both checks: split on `|`, trim, drop empty alternatives; none left → false.
 * True when any alternative resolves through the JSON:API walk or, failing that, the getter walk.
 * Each alternative and each walk is guarded on its own: a throw counts as false and the rest are still tried.
 */
function checkScopedValue(value: string, data: any, userId: string): boolean {
  // Malformed data (a number, an object) answers false, as the old check did.
  if (typeof value !== "string") return false;
  const alternatives = value
    .split("|")
    .map((alternative) => alternative.trim())
    .filter((alternative) => alternative.length > 0);

  for (const alternative of alternatives) {
    try {
      const segments = alternative.split(".");
      if (safe(() => resolveJsonApiPath(data, segments, userId)) || safe(() => walkGetters(data, segments, 0, userId)))
        return true;
    } catch {
      /* false */
    }
  }

  return false;
}

/**
 * The JSON:API walk. The record is a model or dehydrated object (its `jsonApi` is an object) or a raw
 * resource. Each segment names a relationship: the exact name, else the first relationship (in API
 * order) whose normalised name matches. Null or missing linkage → false. The last segment compares the
 * linkage ids with the user id; earlier segments hop to each linked resource in the record's `included`
 * (read once, from `data`), by `type` and `id`. The single-segment path `id` compares the record's own id.
 */
function resolveJsonApiPath(data: any, segments: string[], userId: string): boolean {
  let resource: any;
  let included: any[];

  if (data !== null && typeof data === "object" && data.jsonApi !== null && typeof data.jsonApi === "object") {
    resource = data.jsonApi;
    included = Array.isArray(data.included) ? data.included : [];
  } else if (isRawResource(data)) {
    resource = data;
    included = [];
  } else {
    return false;
  }

  if (segments.length === 0 || (segments.length === 1 && segments[0] === "id"))
    return resource.id !== undefined && resource.id !== null && String(resource.id) === userId;

  let nodes: any[] = [resource];
  for (let index = 0; index < segments.length; index++) {
    const isLast = index === segments.length - 1;
    const next: any[] = [];

    for (const node of nodes) {
      const linkage = readLinkage(node, segments[index]);
      if (!linkage) continue;

      if (isLast) {
        if (linkage.some((item) => item !== null && item !== undefined && String(item.id) === userId)) return true;
        continue;
      }

      for (const item of linkage) {
        if (item === null || item === undefined) continue;
        const found = included.find(
          (candidate: any) =>
            candidate !== null &&
            typeof candidate === "object" &&
            candidate.type === item.type &&
            String(candidate.id) === String(item.id),
        );
        if (found) next.push(found);
      }
    }

    if (isLast || next.length === 0) return false;
    nodes = next;
  }

  return false;
}

/** The linkage items of a resource's relationship named by `segment` (exact, then normalised), or undefined. */
function readLinkage(resource: any, segment: string): any[] | undefined {
  const relationships = resource?.relationships;
  if (relationships === null || typeof relationships !== "object") return undefined;

  let relationship: any;
  if (Object.prototype.hasOwnProperty.call(relationships, segment)) {
    relationship = relationships[segment];
  } else {
    const wanted = normaliseName(segment);
    const name = Object.keys(relationships).find((key) => normaliseName(key) === wanted);
    if (name === undefined) return undefined;
    relationship = relationships[name];
  }

  const linkage = relationship?.data;
  if (linkage === null || linkage === undefined) return undefined;
  return Array.isArray(linkage) ? linkage : [linkage];
}

/** A raw JSON:API resource: a plain object with its own string `type` and its own `id`. */
function isRawResource(value: any): boolean {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype &&
    Object.prototype.hasOwnProperty.call(value, "type") &&
    typeof value.type === "string" &&
    Object.prototype.hasOwnProperty.call(value, "id")
  );
}

/**
 * The getter walk: follows `parts` from `index` through properties and getters. A throw or a
 * `null`/`undefined` value → false; an array → any element continues on the same segment; a missing
 * property tries the normalised name over own property names, then prototype getter names (first match).
 * At the end, true when the value (or any item of it) is the user's id, or an object with that id.
 */
function walkGetters(current: any, parts: string[], index: number, userId: string): boolean {
  if (current === null || current === undefined) return false;

  if (index >= parts.length) return matchesUser(current, userId);

  if (!current) return false;

  if (Array.isArray(current)) return current.some((item) => safe(() => walkGetters(item, parts, index, userId)));

  const next = readProperty(current, parts[index]);
  if (next === undefined) return false;

  return walkGetters(next, parts, index + 1, userId);
}

/** The value at the end of a getter walk matches the user: its id, any item's id, or the value itself. */
function matchesUser(value: any, userId: string): boolean {
  if (value === null || value === undefined) return false;

  if (Array.isArray(value)) return value.some((item) => safe(() => matchesSingle(item, userId)));

  return matchesSingle(value, userId);
}

function matchesSingle(value: any, userId: string): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "object" && value.id !== undefined && value.id !== null) return value.id.toString() === userId;
  return value.toString() === userId;
}

/** Reads `name` from `target`; when absent, the first own property, then prototype getter, with the same normalised name. */
function readProperty(target: any, name: string): any {
  const exact = target[name];
  if (exact !== undefined) return exact;

  if (typeof target !== "object" && typeof target !== "function") return undefined;

  const wanted = normaliseName(name);

  const own = Object.getOwnPropertyNames(target).find((key) => normaliseName(key) === wanted);
  if (own !== undefined) return target[own];

  for (let proto = Object.getPrototypeOf(target); proto !== null; proto = Object.getPrototypeOf(proto)) {
    for (const key of Object.getOwnPropertyNames(proto)) {
      if (normaliseName(key) !== wanted) continue;
      const descriptor = Object.getOwnPropertyDescriptor(proto, key);
      if (descriptor?.get) return target[key];
    }
  }

  return undefined;
}

/** Lower case, `-` and `_` removed: "work_order" and "work-order" both become "workorder". */
function normaliseName(name: string): string {
  return name.toLowerCase().replace(/[-_]/g, "");
}

/** Runs a walk; a throw counts as false. */
function safe(walk: () => boolean): boolean {
  try {
    return walk() === true;
  } catch {
    return false;
  }
}
