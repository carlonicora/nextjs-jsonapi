"use client";

import { MailIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { showToast } from "../../../../utils/toast";
import { errorToast } from "../../../../components";
import { useIsInActionBar } from "../../../../contexts/ActionBarContext";
import { Modules } from "../../../../core";
import { Action } from "../../../../permissions";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../../shadcnui";
import { useCurrentUserContext } from "../../contexts";
import { UserInterface } from "../../data";
import { UserService } from "../../data/user.service";

type UserResentInvitationEmailProps = {
  user: UserInterface;
};

function UserResentInvitationEmailInternal({ user }: UserResentInvitationEmailProps) {
  const [open, setOpen] = useState<boolean>(false);
  const t = useTranslations();
  const inActionBar = useIsInActionBar();

  const sendInvitationEmail = async () => {
    try {
      await UserService.sendInvitation({ userId: user.id, companyId: user.company!.id });

      setOpen(false);
      showToast(t(`user.resend_activation.email_sent`), {
        description: t(`user.resend_activation.email_sent_description`, { email: user.email }),
      });
    } catch (error) {
      errorToast({ title: t(`common.errors.error`), error: error });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <DialogTrigger
              render={
                <Button
                  size="sm"
                  variant={inActionBar ? "outline" : "ghost"}
                  className={inActionBar ? undefined : "text-muted-foreground"}
                  aria-label={inActionBar ? undefined : t(`user.buttons.resend_activation`)}
                />
              }
            />
          }
        >
          <MailIcon />
          {inActionBar && t(`user.buttons.resend_activation`)}
        </TooltipTrigger>
        <TooltipContent>{t(`user.buttons.resend_activation`)}</TooltipContent>
      </Tooltip>
      <DialogContent className={`flex max-h-[70vh] max-w-3xl flex-col overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle>{t(`user.resend_activation.title`)}</DialogTitle>
          <DialogDescription>{t(`user.resend_activation.subtitle`)}</DialogDescription>
        </DialogHeader>
        {t(`user.resend_activation.description`, { email: user.email })}
        <div className="flex justify-end">
          <Button className="me-2" variant={"outline"} type={`button`} onClick={() => setOpen(false)}>
            {t(`ui.buttons.cancel`)}
          </Button>
          <Button
            type="submit"
            onClick={(e) => {
              e.preventDefault();
              sendInvitationEmail();
            }}
          >
            {t(`user.buttons.resend_activation`)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function UserResentInvitationEmail(props: UserResentInvitationEmailProps) {
  const { hasPermissionToModule } = useCurrentUserContext<UserInterface>();
  if (!hasPermissionToModule({ module: Modules.User, action: Action.Update, data: props.user })) return null;

  return <UserResentInvitationEmailInternal {...props} />;
}
