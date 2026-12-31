/**
 * Bootstrapper Updater
 *
 * Updates the Bootstrapper.ts file to register new modules.
 */

import * as fs from "fs";
import { FrontendTemplateData } from "../types/template-data.interface";

const BOOTSTRAPPER_PATH = "apps/web/src/config/Bootstrapper.ts";

/**
 * Get the subdirectory path from targetDir, stripping the base "features" or "foundations" prefix
 * since the @/features/ alias already provides that base.
 *
 * @param targetDir - Target directory (e.g., "features/customer-management" or "features")
 * @returns Subdirectory path (e.g., "customer-management" or "")
 */
function getSubdirectoryPath(targetDir: string): string {
  const segments = targetDir.split("/");
  // Remove the first segment (features or foundations) since @/features/ already includes it
  return segments.slice(1).join("/");
}

export interface BootstrapperUpdateResult {
  success: boolean;
  message: string;
  alreadyRegistered?: boolean;
}

const ALL_MODULES_OPENING = "const allModules = {";

/**
 * Insert a module entry as the last one of the `allModules` object.
 *
 * Braces are matched outside strings and comments, so entries may hold nested objects.
 *
 * @param content - Bootstrapper.ts source
 * @param entry - Entry to insert, with its indentation and trailing comma
 * @returns The updated source
 * @throws When the object, or its closing brace, is not found
 */
export function insertModuleEntry(content: string, entry: string): string {
  const openingIndex = content.indexOf(ALL_MODULES_OPENING);
  if (openingIndex === -1) throw new Error("allModules object not found");

  const openingBrace = openingIndex + ALL_MODULES_OPENING.length - 1;
  // Open "{" and "`" still to be closed: a template literal can hold code, which can hold another one.
  const open: string[] = [];
  // Last character that is neither whitespace nor comment: where a missing comma goes.
  let lastCode = openingBrace;
  let closingBrace = -1;

  for (let i = openingBrace; i < content.length; i++) {
    const char = content[i];

    if (open[open.length - 1] === "`") {
      if (char === "\\") i++;
      else if (char === "`") open.pop();
      else if (char === "$" && content[i + 1] === "{") {
        open.push("{");
        i++;
      }
      lastCode = i;
      continue;
    }

    if (content.startsWith("//", i) || content.startsWith("/*", i)) {
      const terminator = content[i + 1] === "/" ? "\n" : "*/";
      const end = content.indexOf(terminator, i + 2);
      if (end === -1) break;
      i = end + terminator.length - 1;
      continue;
    }

    if (/\s/.test(char)) continue;

    if (char === '"' || char === "'") {
      i++;
      while (i < content.length && content[i] !== char) i += content[i] === "\\" ? 2 : 1;
    } else if (char === "{" || char === "`") {
      open.push(char);
    } else if (char === "}") {
      open.pop();
      if (open.length === 0) {
        closingBrace = i;
        break;
      }
    }
    lastCode = i;
  }

  if (closingBrace === -1) throw new Error("allModules object not found");

  const needsComma = lastCode !== openingBrace && content[lastCode] !== ",";
  const body = content.slice(0, lastCode + 1) + (needsComma ? "," : "") + content.slice(lastCode + 1, closingBrace);

  return `${body.trimEnd()}\n${entry}\n${content.slice(closingBrace)}`;
}

/**
 * Update Bootstrapper.ts to add a new module
 *
 * @param data - Frontend template data
 * @param webBasePath - Base path to web app
 * @param dryRun - Whether to perform a dry run
 * @returns Update result
 */
export function updateBootstrapper(
  data: FrontendTemplateData,
  webBasePath: string,
  dryRun: boolean = false
): BootstrapperUpdateResult {
  const { names, targetDir } = data;
  const bootstrapperPath = `${webBasePath}/${BOOTSTRAPPER_PATH}`;

  // Check if file exists
  if (!fs.existsSync(bootstrapperPath)) {
    return {
      success: false,
      message: `Bootstrapper.ts not found at ${bootstrapperPath}`,
    };
  }

  let content = fs.readFileSync(bootstrapperPath, "utf-8");

  // Check if module is already registered (exact match to avoid e.g. "InvoiceModule" matching "InvoiceLineModule")
  const modulePattern = new RegExp(`\\b${names.pascalCase}Module\\b`, "g");
  if (modulePattern.test(content)) {
    return {
      success: true,
      message: `Module ${names.pascalCase} already registered in Bootstrapper.ts`,
      alreadyRegistered: true,
    };
  }

  // Add import statement
  const subdir = getSubdirectoryPath(targetDir);
  const subdirPath = subdir ? `${subdir}/` : "";
  const importStatement = `import { ${names.pascalCase}Module } from "@/features/${subdirPath}${names.kebabCase}/${names.pascalCase}Module";`;

  // Find the right place to insert import (after "// Feature module imports" or at end of imports)
  const featureImportsMarker = "// Feature module imports";
  const lastImportMatch = content.match(/^import .* from ".*";$/gm);

  if (content.includes(featureImportsMarker)) {
    // Find the last import after the marker
    const markerIndex = content.indexOf(featureImportsMarker);
    const afterMarker = content.substring(markerIndex);
    const nextNewlineIndex = afterMarker.indexOf("\n");
    const insertPosition = markerIndex + nextNewlineIndex;

    // Find next empty line or start of const
    const afterMarkerContent = content.substring(insertPosition);
    const constIndex = afterMarkerContent.indexOf("\nconst ");

    if (constIndex > 0) {
      const insertAt = insertPosition + constIndex;
      content = content.slice(0, insertAt) + `\n${importStatement}` + content.slice(insertAt);
    }
  } else if (lastImportMatch) {
    // Insert after last import
    const lastImport = lastImportMatch[lastImportMatch.length - 1];
    const lastImportIndex = content.lastIndexOf(lastImport);
    const insertAt = lastImportIndex + lastImport.length;
    content = content.slice(0, insertAt) + `\n${importStatement}` + content.slice(insertAt);
  }

  // Add module to allModules object
  try {
    content = insertModuleEntry(content, generateModuleEntry(data));
  } catch (error) {
    return {
      success: false,
      message: `Bootstrapper.ts not updated: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  if (dryRun) {
    return {
      success: true,
      message: `[DRY RUN] Would update Bootstrapper.ts with ${names.pascalCase}Module`,
    };
  }

  // Write updated content
  fs.writeFileSync(bootstrapperPath, content, "utf-8");

  return {
    success: true,
    message: `Updated Bootstrapper.ts with ${names.pascalCase}Module`,
  };
}

/**
 * Generate the import statement for a module
 */
export function generateImportStatement(data: FrontendTemplateData): string {
  const { names, targetDir } = data;
  const subdir = getSubdirectoryPath(targetDir);
  const subdirPath = subdir ? `${subdir}/` : "";
  return `import { ${names.pascalCase}Module } from "@/features/${subdirPath}${names.kebabCase}/${names.pascalCase}Module";`;
}

/**
 * Generate the module registration entry
 */
export function generateModuleEntry(data: FrontendTemplateData): string {
  const { names } = data;
  return `  ${names.pascalCase}: ${names.pascalCase}Module(moduleFactory),`;
}
