"use client";

import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, type ReactNode, useEffect, useMemo, useState } from "react";
import { isDocumentEmpty } from "../../../components/editors/blockNoteEditorOptions";
import { ProposedTextField, type ProposedTextFieldMentionProps } from "../../../components/editors/ProposedTextField";
import { MicroLabel } from "../../../components/typography";
import { Badge, Button } from "../../../shadcnui";
import type { AssistantMessageInterface } from "../../assistant-message/data/AssistantMessageInterface";
import type { AssistantActionStatus } from "../data/AssistantActionInterface";
import { AssistantAction } from "../data/AssistantAction";
import { AssistantActionService } from "../data/AssistantActionService";

/**
 * Status pill variants. Soft `Badge` variants only — a hand-rolled
 * `bg-*-100 text-*-800` span is never a status pill (typography rule 8).
 */
const STATUS_VARIANT: Record<AssistantActionStatus, "softBlue" | "softGreen" | "softRed" | "softGray"> = {
  pending: "softBlue",
  approved: "softBlue",
  executed: "softGreen",
  denied: "softRed",
  failed: "softRed",
  expired: "softGray",
};

/**
 * Literal i18n keys (not a template literal) so the key set stays greppable
 * and every one of them can be verified against the app's messages file.
 */
const STATUS_LABEL_KEY: Record<AssistantActionStatus, string> = {
  pending: "features.assistant.approval.status.pending",
  approved: "features.assistant.approval.status.approved",
  executed: "features.assistant.approval.status.executed",
  denied: "features.assistant.approval.status.denied",
  failed: "features.assistant.approval.status.failed",
  expired: "features.assistant.approval.status.expired",
};

/**
 * One referenced record, already resolved to a display name by the API.
 * `id` exists for React keys only — it is NEVER rendered.
 */
interface ProposalRef {
  id: string;
  type: string;
  label: string;
}

/**
 * The operator's presentation payload (`AssistantAction.proposal`). Every
 * referenced record arrives resolved to a name, so the card never has to show
 * an id — an unknown or out-of-scope record is resolved to "(not found)" by
 * the API.
 */
interface OperatorActionProposal {
  /** JSON:API type of the record being written. */
  type: string;
  /** update / delete / link / unlink: the target record. Absent on create. */
  target?: ProposalRef;
  /** create / update: the field values being written. */
  attributes?: Record<string, unknown>;
  /** create: related records, resolved. The run's scope relationship is stripped by the API. */
  relationships?: Record<string, ProposalRef[]>;
  /** link / unlink: the relationship name… */
  relationship?: string;
  /** …and the records being linked or unlinked. */
  targets?: ProposalRef[];
  /** link: the record a single link replaces. */
  replaces?: ProposalRef[];
  /**
   * create: the attribute keys the user may edit before approving, with how
   * each is edited. A `"richtext"` value is a serialised BlockNote document.
   * link: an edge field, keyed `edge:<targetId>:<fieldName>`, is edited as `"text"`.
   */
  editable?: Record<string, EditableKind>;
}

/** An edge-field attribute key of a link proposal: `edge:<targetId>:<fieldName>`. */
const EDGE_KEY = /^edge:([^:]+):(.+)$/;

/** How an editable proposed attribute is edited. */
type EditableKind = "text" | "richtext";

/**
 * One editable attribute of a pending create proposal. `"plain"` is a
 * `"richtext"` value that is not a BlockNote document: it is edited as plain
 * text instead.
 */
interface EditableField {
  key: string;
  kind: "text" | "richtext" | "plain";
  /** The proposed value, as served. */
  original: string;
  /** richtext: the proposed blocks (stable reference for the editor). */
  blocks: unknown[];
  /** The proposed value holds text: the server refuses emptying it. */
  filled: boolean;
}

/**
 * A parsed `toolArgs` payload, used only as the legacy fallback for actions
 * created before `proposal` existed.
 *
 * NOTE on the key name: `create_entity` / `update_entity` declare the field
 * values under `fields` (see `agents/operator/tools/entity-write.tools.ts`),
 * while other producers use the JSON:API-shaped `attributes`. Both are read so
 * the card never silently degrades to the bare summary. Relationships are NOT
 * read from here: `toolArgs` carries ids only, and no id is ever rendered.
 */
interface LegacyProposal {
  type: string;
  attributes: Record<string, unknown>;
}

interface ProposalRow {
  key: string;
  label: string;
  value: string;
  /** Set on an editable attribute of a pending create: the row renders a field. */
  field?: EditableField;
  /** A non-editable BlockNote value: the row renders the read-only rich text. */
  blocks?: unknown[];
  /** The bare attribute key (`key` is `attribute:<key>`). */
  attributeKey?: string;
}

/**
 * Entity label from a JSON:API type: drop a trailing "s", upper-case the first
 * letter. Short types (three letters or fewer after singularising) are
 * acronyms in this domain — "npcs" → "NPC", "pcs" → "PC" — so they are
 * upper-cased whole.
 */
function humaniseType(type: string): string {
  const singular = type.endsWith("s") ? type.slice(0, -1) : type;
  if (singular.length <= 3) return singular.toUpperCase();
  return singular.charAt(0).toUpperCase() + singular.slice(1);
}

/** `tldr` → `Tldr`, `publicDescription` → `Public description`. */
function humaniseKey(key: string): string {
  const words = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The untyped call signature of next-intl's `t`. Every key below is computed
 * from wire identifiers, so the generated message-key union cannot describe it.
 */
type LooseTranslate = ((key: string, values?: Record<string, unknown>) => string) & {
  has?: (key: string) => boolean;
};

/**
 * Translates `key` when the host app defines it, else `undefined`. `t.has` is
 * the only non-throwing probe: a plain `t()` on a missing key either throws or
 * returns the key path, depending on the app's next-intl error handler.
 */
function translateIfPresent(t: LooseTranslate, key: string, values?: Record<string, unknown>): string | undefined {
  if (typeof t.has !== "function" || !t.has(key)) return undefined;
  try {
    const text = t(key, values);
    return text && text !== key ? text : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Message-key segments a JSON:API type may be filed under in the app's
 * `features.<feature>` namespace: `npcs` → `npc`, `knives` → `knife`,
 * `stories` → `story`, `scene-cornerstones` → `scene-cornerstone` and
 * `sceneCornerstone`.
 */
function featureKeyCandidates(type: string): string[] {
  if (!type) return [];
  const singulars = new Set<string>();
  if (type.endsWith("ives")) singulars.add(`${type.slice(0, -4)}ife`);
  if (type.endsWith("ies")) singulars.add(`${type.slice(0, -3)}y`);
  if (type.endsWith("s")) singulars.add(type.slice(0, -1));
  singulars.add(type);
  const candidates = new Set<string>();
  for (const singular of singulars) {
    candidates.add(singular);
    candidates.add(singular.replace(/[-_]+([a-z0-9])/g, (_, letter: string) => letter.toUpperCase()));
  }
  return [...candidates];
}

/**
 * Label of an attribute or relationship, in the active language. Tries, in
 * order: the entity editor's own label (`features.<feature>.fields.<key>.label`),
 * the generic `ui.fields.<key>`, then the humanised key — so a field no app
 * catalogue knows still renders exactly as it did before translation existed.
 */
function fieldLabel(t: LooseTranslate, type: string, key: string): string {
  for (const feature of featureKeyCandidates(type)) {
    const label = translateIfPresent(t, `features.${feature}.fields.${key}.label`);
    if (label !== undefined) return label;
  }
  return translateIfPresent(t, `ui.fields.${key}`) ?? humaniseKey(key);
}

/** Singular entity name from the app's `entities.<type>` plural message, else the humanised type. */
function entityName(t: LooseTranslate, type: string): string {
  return translateIfPresent(t, `entities.${type}`, { count: 1 }) ?? humaniseType(type);
}

/** Renders one non-document attribute value as text. `undefined` means "skip this row". */
function formatAttribute(value: unknown, yes: string, no: string): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "boolean") return value ? yes : no;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : undefined;
  if (Array.isArray(value)) {
    const joined = value
      .map((entry) =>
        entry === null || entry === undefined ? "" : typeof entry === "object" ? JSON.stringify(entry) : String(entry),
      )
      .filter((entry) => entry !== "")
      .join(", ");
    return joined === "" ? undefined : joined;
  }
  if (typeof value === "string") {
    // A BlockNote document never gets here: its row renders the read-only rich text.
    return value.trim() === "" ? undefined : value;
  }
  if (typeof value === "object") {
    const serialised = JSON.stringify(value);
    return serialised === "{}" ? undefined : serialised;
  }
  return undefined;
}

/** Joins the display names of resolved records. `undefined` means "skip this row". */
function formatRefs(refs: ProposalRef[]): string | undefined {
  const labels = refs.map((ref) => ref.label).filter((label) => label.trim() !== "");
  return labels.length ? labels.join(", ") : undefined;
}

/** A `{ id, type, label }` record, or `undefined` when the entry is not one. */
function asRef(value: unknown): ProposalRef | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const { id, type, label } = value as { id?: unknown; type?: unknown; label?: unknown };
  if (typeof label !== "string") return undefined;
  return {
    id: typeof id === "string" ? id : "",
    type: typeof type === "string" ? type : "",
    label,
  };
}

function asRefs(value: unknown): ProposalRef[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const ref = asRef(entry);
    return ref ? [ref] : [];
  });
}

/**
 * Parses the action's `proposal` — the API's presentation payload, where every
 * referenced record already carries its display name. Returns `undefined` when
 * the payload is absent or unparseable, so the card can fall back to the
 * legacy `toolArgs` attributes.
 */
function parseOperatorProposal(proposal: string | undefined): OperatorActionProposal | undefined {
  if (!proposal) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(proposal);
  } catch {
    return undefined;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return undefined;

  const payload = parsed as Record<string, unknown>;
  const attributes =
    payload.attributes && typeof payload.attributes === "object" && !Array.isArray(payload.attributes)
      ? (payload.attributes as Record<string, unknown>)
      : undefined;

  const relationships: Record<string, ProposalRef[]> = {};
  if (payload.relationships && typeof payload.relationships === "object" && !Array.isArray(payload.relationships)) {
    for (const [key, value] of Object.entries(payload.relationships as Record<string, unknown>)) {
      relationships[key] = asRefs(value);
    }
  }

  let editable: Record<string, EditableKind> | undefined;
  if (payload.editable && typeof payload.editable === "object" && !Array.isArray(payload.editable)) {
    editable = {};
    for (const [key, kind] of Object.entries(payload.editable as Record<string, unknown>)) {
      if (kind === "text" || kind === "richtext") editable[key] = kind;
    }
  }

  return {
    type: typeof payload.type === "string" ? payload.type : "",
    target: asRef(payload.target),
    attributes,
    relationships,
    relationship: typeof payload.relationship === "string" ? payload.relationship : undefined,
    targets: asRefs(payload.targets),
    replaces: asRefs(payload.replaces),
    editable,
  };
}

/** A serialised document whose blocks are an empty array: an empty rich text. */
function isEmptyDocumentString(value: string): boolean {
  if (value.trim() === "") return true;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length === 0;
  } catch {
    return false;
  }
}

/**
 * The editable attributes of a create proposal, by key. A key whose proposed
 * value is not a string (or absent) is not editable: it renders as today.
 */
function buildEditableFields(
  proposal: OperatorActionProposal | undefined,
  documents: Record<string, unknown[]>,
): Map<string, EditableField> {
  const fields = new Map<string, EditableField>();
  if (!proposal?.editable) return fields;
  for (const [key, kind] of Object.entries(proposal.editable)) {
    const value = proposal.attributes?.[key];
    if (typeof value !== "string") continue;
    if (kind === "text") {
      fields.set(key, { key, kind: "text", original: value, blocks: [], filled: value.trim() !== "" });
      continue;
    }
    if (isEmptyDocumentString(value)) {
      fields.set(key, { key, kind: "richtext", original: value, blocks: [], filled: false });
      continue;
    }
    const blocks = documents[key];
    if (blocks) {
      fields.set(key, { key, kind: "richtext", original: value, blocks, filled: !isDocumentEmpty(blocks) });
      continue;
    }
    fields.set(key, { key, kind: "plain", original: value, blocks: [], filled: value.trim() !== "" });
  }
  return fields;
}

/**
 * Legacy fallback for actions created before `proposal` existed: parses the
 * field values out of `toolArgs`. Returns `undefined` whenever the payload is
 * absent, unparseable or carries no field values — the card then falls back to
 * the summary alone, which must always still render with its buttons.
 *
 * Relationships are deliberately ignored here: `toolArgs` names them by id
 * only, and an id must never reach the screen.
 */
function parseLegacyProposal(toolArgs: string | undefined): LegacyProposal | undefined {
  if (!toolArgs) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(toolArgs);
  } catch {
    return undefined;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return undefined;

  const payload = parsed as Record<string, unknown>;
  const attributes = payload.attributes ?? payload.fields;
  if (!attributes || typeof attributes !== "object" || Array.isArray(attributes)) return undefined;

  return {
    type: typeof payload.type === "string" ? payload.type : "",
    attributes: attributes as Record<string, unknown>,
  };
}

interface Props extends ProposedTextFieldMentionProps {
  /** Id of the pending AssistantAction linked to the approval-request message. */
  actionId: string;
  /** Human-readable summary fallback (the approval-request message content). */
  summary?: string;
  /**
   * Relationship keys from the proposal that must not be rendered as rows.
   *
   * The write tools discard the model's scope relationship and force the run's
   * own scope, so showing it is noise at best and wrong at worst (the proposal
   * may name a different record than the one that will actually be written).
   * The host app names the keys it forces — e.g. `["campaign"]`.
   */
  hiddenRelationshipKeys?: string[];
  /** Invoked with the resumed assistant message returned by approve/deny. */
  onResolved?: (message: AssistantMessageInterface) => void;
}

/**
 * Renders an `approval-request` assistant message as an action card:
 * the destructive-tool summary, the proposed record (what the assistant wants
 * to write), plus Approve / Deny buttons. Buttons are only actionable while the
 * underlying AssistantAction is `pending`.
 *
 * NOTE: plain `<Button>` elements on purpose — never wrapped inside any
 * Base UI trigger component (no nested buttons, no `asChild`).
 */
export function ApprovalActionCard({
  actionId,
  summary,
  onResolved,
  hiddenRelationshipKeys,
  mentionSearchFn,
  mentionSearchParams,
  mentionResolveFn,
  suggestionMenuComponent,
  mentionNameResolver,
  onWarmMentions,
}: Props) {
  const t = useTranslations();
  // The user's edits of a pending create: plain values by key, rich-text blocks
  // by key (set on the editor's first real change), and whether each rich text
  // is now empty (from the editor).
  const [textDrafts, setTextDrafts] = useState<Record<string, string>>({});
  const [richDrafts, setRichDrafts] = useState<Record<string, unknown[]>>({});
  const [richEmpty, setRichEmpty] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<AssistantActionStatus | undefined>(undefined);
  const [actionSummary, setActionSummary] = useState<string | undefined>(undefined);
  const [toolName, setToolName] = useState<string | undefined>(undefined);
  const [toolArgs, setToolArgs] = useState<string | undefined>(undefined);
  const [actionProposal, setActionProposal] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState<boolean>(false);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const action = await AssistantActionService.findOne({ id: actionId });
        if (cancelled || !action) return;
        setStatus(action.status);
        setActionSummary(action.summary);
        setToolName(action.toolName);
        setToolArgs(action.toolArgs);
        setActionProposal(action.proposal);
      } catch (error) {
        console.error(`ApprovalActionCard: failed to fetch assistant action ${actionId}`, error);
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [actionId]);

  // The API's resolved payload wins; `toolArgs` is only the legacy fallback
  // (attributes alone — it names related records by id, which is never shown).
  const presented = useMemo(() => parseOperatorProposal(actionProposal), [actionProposal]);
  const legacy = useMemo(() => (presented ? undefined : parseLegacyProposal(toolArgs)), [presented, toolArgs]);
  const isUpdate = toolName === "update_entity";
  const isDelete = toolName === "delete_entity";
  const entityType = presented?.type ?? legacy?.type ?? "";
  const loose = t as unknown as LooseTranslate;
  const entityLabel = entityName(loose, entityType);
  const targetLabel = presented?.target?.label ?? "";
  // Only a pending create with `editable` shows fields; everything else renders as before.
  // Rich-text attributes as blocks; the model owns the string → blocks conversion.
  const documents = useMemo(
    () => AssistantAction.documentAttributes(presented?.attributes ?? legacy?.attributes),
    [presented, legacy],
  );
  const editableFields = useMemo(
    () => (status === "pending" ? buildEditableFields(presented, documents) : new Map<string, EditableField>()),
    [status, presented, documents],
  );

  const rows = useMemo<ProposalRow[]>(() => {
    const yes = t("features.assistant.approval.proposal.yes");
    const no = t("features.assistant.approval.proposal.no");
    const attributes = presented?.attributes ?? legacy?.attributes;
    // A link's edge fields (`edge:<targetId>:<fieldName>`) render after the link rows,
    // labelled with the field and the linked record it belongs to.
    const edgeRows: ProposalRow[] = [];
    const attributeRows = Object.entries(attributes ?? {}).flatMap<ProposalRow>(([key, value]) => {
      const field = editableFields.get(key);
      const edge = presented ? EDGE_KEY.exec(key) : null;
      if (edge) {
        const [, targetId, fieldName] = edge;
        const edgeTarget = presented?.targets?.find((ref) => ref.id === targetId)?.label;
        const base = fieldLabel(loose, entityType, fieldName);
        const label = edgeTarget ? `${base} · ${edgeTarget}` : base;
        if (field) {
          edgeRows.push({ key: `attribute:${key}`, label, value: "", field });
        } else {
          const text = formatAttribute(value, yes, no);
          if (text !== undefined) edgeRows.push({ key: `attribute:${key}`, label, value: text });
        }
        return [];
      }
      if (field) return [{ key: `attribute:${key}`, label: fieldLabel(loose, entityType, key), value: "", field }];
      const blocks = documents[key];
      if (blocks)
        return isDocumentEmpty(blocks)
          ? []
          : [
              {
                key: `attribute:${key}`,
                label: fieldLabel(loose, entityType, key),
                value: "",
                blocks,
                attributeKey: key,
              },
            ];
      const text = formatAttribute(value, yes, no);
      return text === undefined
        ? []
        : [{ key: `attribute:${key}`, label: fieldLabel(loose, entityType, key), value: text }];
    });
    if (!presented) return attributeRows;

    const hidden = new Set(hiddenRelationshipKeys ?? []);
    const relationshipRows = Object.entries(presented.relationships ?? {}).flatMap<ProposalRow>(([key, refs]) => {
      if (hidden.has(key)) return [];
      const text = formatRefs(refs);
      return text === undefined
        ? []
        : [{ key: `relationship:${key}`, label: fieldLabel(loose, entityType, key), value: text }];
    });

    const linkRows: ProposalRow[] = [];
    if (presented.relationship) {
      linkRows.push({
        key: "link:relationship",
        label: t("features.assistant.approval.proposal.relationship"),
        value: fieldLabel(loose, entityType, presented.relationship),
      });
    }
    const targetsText = formatRefs(presented.targets ?? []);
    if (targetsText !== undefined) {
      linkRows.push({
        key: "link:records",
        label: t("features.assistant.approval.proposal.records"),
        value: targetsText,
      });
    }
    const replacesText = formatRefs(presented.replaces ?? []);
    if (replacesText !== undefined) {
      linkRows.push({
        key: "link:replaces",
        label: t("features.assistant.approval.proposal.replaces"),
        value: replacesText,
      });
    }

    return [...attributeRows, ...relationshipRows, ...linkRows, ...edgeRows];
  }, [presented, legacy, t, loose, entityType, hiddenRelationshipKeys, editableFields, documents]);

  // A delete has no rows: its box is the heading alone, naming the record.
  const hasProposal = rows.length > 0 || (isDelete && targetLabel !== "");

  const actionable = status === "pending" && !busy && !failed;

  /** Whether a field is empty now: the draft, else the proposed value. */
  const isFieldEmpty = (field: EditableField): boolean => {
    if (field.kind === "richtext") return field.key in richEmpty ? richEmpty[field.key] : !field.filled;
    return (textDrafts[field.key] ?? field.original).trim() === "";
  };

  // The server refuses emptying a field it proposed with text: Approve waits until it is filled again.
  const emptiedField = [...editableFields.values()].some((field) => field.filled && isFieldEmpty(field));

  /** Only the changed fields; a rich text as its stringified blocks. */
  const collectEdits = (): Record<string, string> => {
    const edits: Record<string, string> = {};
    for (const field of editableFields.values()) {
      if (field.kind === "richtext") {
        if (field.key in richDrafts) edits[field.key] = JSON.stringify(richDrafts[field.key]);
        continue;
      }
      const draft = textDrafts[field.key];
      if (draft !== undefined && draft !== field.original) edits[field.key] = draft;
    }
    return edits;
  };

  /** After an approve with edits: the card shows the saved values. */
  const applyEditsToProposal = (edits: Record<string, string>) => {
    if (!actionProposal) return;
    try {
      const parsed = JSON.parse(actionProposal) as Record<string, unknown>;
      const attributes =
        parsed.attributes && typeof parsed.attributes === "object"
          ? (parsed.attributes as Record<string, unknown>)
          : {};
      setActionProposal(JSON.stringify({ ...parsed, attributes: { ...attributes, ...edits } }));
    } catch {
      // The proposal parsed before (the fields came from it); nothing to update otherwise.
    }
  };

  const resolve = async (kind: "approve" | "deny") => {
    if (!actionable) return;
    if (kind === "approve" && emptiedField) return;
    setBusy(true);
    try {
      const edits = kind === "approve" ? collectEdits() : {};
      const hasEdits = Object.keys(edits).length > 0;
      const message =
        kind === "approve"
          ? await AssistantActionService.approve(hasEdits ? { id: actionId, edits } : { id: actionId })
          : await AssistantActionService.deny({ id: actionId });
      if (hasEdits) applyEditsToProposal(edits);
      setStatus(kind === "approve" ? "executed" : "denied");
      if (message) onResolved?.(message);
    } catch (error) {
      console.error(`ApprovalActionCard: failed to ${kind} assistant action ${actionId}`, error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const mentions: ProposedTextFieldMentionProps = {
    mentionSearchFn,
    mentionSearchParams,
    mentionResolveFn,
    suggestionMenuComponent,
    mentionNameResolver,
    onWarmMentions,
  };

  const pendingMentionLabel = t("features.assistant.approval.proposal.new");

  /** One editable proposed value: a one-line field, a plain box, or the rich-text editor. */
  const renderField = (field: EditableField, label: string): ReactNode => {
    const common = {
      id: `approval-${actionId}-${field.key}`,
      "aria-label": label,
      "data-testid": `approval-field-${field.key}`,
    };
    if (field.kind === "richtext")
      return (
        <ProposedTextField
          {...common}
          {...mentions}
          variant="richtext"
          type={entityType}
          initialContent={field.blocks}
          pendingMentionLabel={pendingMentionLabel}
          onChange={(blocks, isEmpty) => {
            setRichDrafts((drafts) => ({ ...drafts, [field.key]: blocks }));
            setRichEmpty((empty) => ({ ...empty, [field.key]: isEmpty }));
          }}
        />
      );
    return (
      <ProposedTextField
        {...common}
        variant="text"
        multiline={field.kind === "plain" && field.original.includes("\n")}
        value={textDrafts[field.key] ?? field.original}
        onChange={(value) => setTextDrafts((drafts) => ({ ...drafts, [field.key]: value }))}
        className="w-full"
      />
    );
  };

  return (
    <div className="border-border bg-muted/30 flex flex-col gap-2 rounded-xl border p-3.5">
      <MicroLabel className="flex items-center gap-2">
        <ShieldAlert className="text-warning h-3.5 w-3.5" />
        <span>{t("features.assistant.approval.title")}</span>
        {status && status !== "pending" && (
          <Badge variant={STATUS_VARIANT[status]} className="ms-auto tracking-normal normal-case">
            {t(STATUS_LABEL_KEY[status])}
          </Badge>
        )}
      </MicroLabel>
      {/* The summary is server-written English naming internal keys; the
          proposal box below says the same with translated labels, so it wins. */}
      {!hasProposal && <div className="text-foreground text-sm leading-relaxed">{actionSummary ?? summary}</div>}
      {hasProposal && (
        <div className="border-border/60 flex flex-col gap-2 rounded-lg border border-dashed p-3">
          <MicroLabel className="text-muted-foreground flex flex-wrap items-baseline gap-x-2">
            <span>
              {isDelete
                ? t("features.assistant.approval.proposal.deleteHeading", { entity: entityLabel })
                : isUpdate
                  ? t("features.assistant.approval.proposal.updateHeading", { entity: entityLabel })
                  : t("features.assistant.approval.proposal.heading", { entity: entityLabel })}
            </span>
            {targetLabel !== "" && <span className="text-foreground tracking-normal normal-case">{targetLabel}</span>}
          </MicroLabel>
          {rows.length > 0 && (
            <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
              {rows.map((row) =>
                row.field ? (
                  <Fragment key={row.key}>
                    <dt className="text-muted-foreground text-xs leading-relaxed break-words sm:text-sm">
                      {row.label}
                    </dt>
                    <dd className="text-foreground min-w-0 text-sm leading-relaxed">
                      {renderField(row.field, row.label)}
                    </dd>
                  </Fragment>
                ) : row.blocks ? (
                  <Fragment key={row.key}>
                    <dt className="text-muted-foreground text-xs leading-relaxed break-words sm:text-sm">
                      {row.label}
                    </dt>
                    <dd className="text-foreground min-w-0 text-sm leading-relaxed">
                      <ProposedTextField
                        variant="richtext"
                        readOnly
                        id={`approval-${actionId}-${row.attributeKey}`}
                        data-testid={`approval-value-${row.attributeKey}`}
                        type={entityType}
                        initialContent={row.blocks}
                        pendingMentionLabel={pendingMentionLabel}
                        {...mentions}
                      />
                    </dd>
                  </Fragment>
                ) : (
                  <Fragment key={row.key}>
                    <dt className="text-muted-foreground text-xs leading-relaxed break-words sm:text-sm">
                      {row.label}
                    </dt>
                    <dd className="text-foreground text-sm leading-relaxed break-words whitespace-pre-wrap">
                      {row.value}
                    </dd>
                  </Fragment>
                ),
              )}
            </dl>
          )}
        </div>
      )}
      {failed && (
        <div role="alert" className="text-destructive text-xs/relaxed">
          {t("features.assistant.approval.error")}
        </div>
      )}
      <div className="flex items-center gap-2 pt-1">
        <Button size="sm" disabled={!actionable || emptiedField} onClick={() => void resolve("approve")}>
          {t("features.assistant.approval.approve")}
        </Button>
        <Button size="sm" variant="outline" disabled={!actionable} onClick={() => void resolve("deny")}>
          {t("features.assistant.approval.deny")}
        </Button>
      </div>
    </div>
  );
}
