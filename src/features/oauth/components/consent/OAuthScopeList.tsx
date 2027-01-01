"use client";

import { useTranslations } from "next-intl";
import { Eye, Pencil, Image, Upload, Film, FolderPlus, User, Shield, LucideIcon } from "lucide-react";
import { useOAuthScopeText } from "../../hooks/useOAuthScopeText";
import { OAuthScopeInfo } from "../../interfaces/oauth.interface";
import { MicroLabel } from "../../../../components/typography";

export interface OAuthScopeListProps {
  /** List of requested scopes */
  scopes: OAuthScopeInfo[];
}

/** Map scope icons to Lucide components */
const SCOPE_ICONS: Record<string, LucideIcon> = {
  eye: Eye,
  pencil: Pencil,
  image: Image,
  upload: Upload,
  film: Film,
  "folder-plus": FolderPlus,
  user: User,
  shield: Shield,
};

/**
 * List of requested OAuth scopes for consent display
 */
export function OAuthScopeList({ scopes }: OAuthScopeListProps) {
  const t = useTranslations();
  const scopeText = useOAuthScopeText();

  if (scopes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <MicroLabel as="h3">{t("oauth.consent.scopes_heading")}</MicroLabel>
      <ul className="space-y-3">
        {scopes.map((scope) => {
          const IconComponent = scope.icon ? SCOPE_ICONS[scope.icon] : Eye;

          return (
            <li key={scope.scope} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex-shrink-0 mt-0.5">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  {IconComponent && (
                    <IconComponent className="h-4 w-4 text-[color:var(--title-icon-color,var(--primary))]" />
                  )}
                </div>
              </div>
              <div className="flex-1">
                <p className="font-medium">{scopeText(scope).name}</p>
                <p className="text-sm text-muted-foreground">{scopeText(scope).description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
