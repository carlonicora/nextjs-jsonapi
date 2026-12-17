"use client";

import { useTranslations } from "next-intl";
import { useDateFormatter, useMountedNow } from "../../../contexts/DateLocaleContext";
import { Key, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../shadcnui";
import { OAuthClientInterface } from "../interfaces/oauth.interface";

export interface OAuthClientCardProps {
  /** The OAuth client to display */
  client: OAuthClientInterface;
  /** Called when card is clicked */
  onClick?: () => void;
  /** Called when edit is clicked */
  onEdit?: () => void;
  /** Called when delete is clicked */
  onDelete?: () => void;
}

/**
 * Card component for displaying an OAuth client in a list
 */
export function OAuthClientCard({ client, onClick, onEdit, onDelete }: OAuthClientCardProps) {
  const t = useTranslations();
  const { relative } = useDateFormatter();
  const now = useMountedNow();
  // Truncate client ID for display
  const truncatedId =
    client.clientId.length > 12 ? `${client.clientId.slice(0, 8)}...${client.clientId.slice(-4)}` : client.clientId;

  // The relative text renders only after mount: `now` is never read during render.
  const createdAgo = client.createdAt
    ? now
      ? relative(new Date(client.createdAt), { now })
      : undefined
    : t("oauth.ui.card.unknown");

  return (
    <Card
      className={`cursor-pointer transition-colors hover:bg-accent/50 ${!client.isActive ? "opacity-60" : ""}`}
      onClick={onClick}
      data-testid="oauth-client-card"
      data-client-id={client.clientId}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">{client.name}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={client.isActive ? "default" : "secondary"}>
              {client.isActive ? t("oauth.ui.card.active") : t("oauth.ui.card.inactive")}
            </Badge>
            {(onEdit || onDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger onClick={(e) => e.stopPropagation()} data-testid="oauth-client-card-menu">
                  <Button render={<div />} nativeButton={false} variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem
                      data-testid="oauth-client-card-edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                      }}
                    >
                      <Pencil className="h-4 w-4 me-2" />
                      {t("ui.buttons.edit")}
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 me-2" />
                      {t("ui.buttons.delete")}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
        {client.description && <CardDescription className="line-clamp-2">{client.description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="tabular-nums">{truncatedId}</span>
          {createdAgo !== undefined && <span>{t("oauth.ui.card.created", { ago: createdAgo })}</span>}
          <span>{client.isConfidential ? t("oauth.ui.card.confidential") : t("oauth.ui.card.public")}</span>
        </div>
      </CardContent>
    </Card>
  );
}
