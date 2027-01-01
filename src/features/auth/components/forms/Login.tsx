"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { getPublicApiUrl } from "../../../../client/config";
import { errorToast, FormInput, FormPassword } from "../../../../components";
import { isDiscordAuthEnabled, isGoogleAuthEnabled, isInternalAuthEnabled } from "../../../../login";
import {
  Button,
  buttonVariants,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Form,
  Link,
} from "../../../../shadcnui";
import { useAuthContext } from "../../contexts";
import { AuthService } from "../../data/auth.service";
import { AuthComponent } from "../../enums";
import { useCompleteLogin } from "../../hooks/useCompleteLogin";
import { GoogleSignInButton } from "../buttons/GoogleSignInButton";

export function Login() {
  const t = useTranslations();
  const { setComponentType } = useAuthContext();
  const completeLogin = useCompleteLogin();

  // Read referral code from cookie on mount
  const [referralCode, setReferralCode] = useState<string | null>(null);

  useEffect(() => {
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
      const [name, value] = cookie.split("=");
      if (name === "referral_code" && value) {
        setReferralCode(decodeURIComponent(value));
        break;
      }
    }
  }, []);

  // Helper function to build OAuth URL with referral
  const buildDiscordOAuthUrl = (): string => {
    const baseUrl = `${getPublicApiUrl()}auth/discord`;
    if (!referralCode) return baseUrl;
    return `${baseUrl}?referral=${encodeURIComponent(referralCode)}`;
  };

  const formSchema = z.object({
    email: z.string().email({
      message: t(`common.errors.invalid_email`),
    }),
    password: z.string().min(3, { message: t(`auth.errors.password_too_short`) }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<z.infer<typeof formSchema>> = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await AuthService.login({
        email: values.email,
        password: values.password,
      });

      completeLogin(response);
    } catch (e) {
      console.error("[Login] Login error:", e);
      errorToast({
        title: t(`common.errors.error`),
        error: e,
      });
    }
  };

  return (
    <>
      <CardHeader data-testid="page-login-container">
        <CardTitle className="text-[color:var(--title-color,var(--primary))] flex flex-col items-center pb-10 text-4xl">
          <Image src="/logo.webp" alt="Logo" width={100} height={100} priority />
          {t("auth.buttons.login")}
        </CardTitle>

        <CardDescription className="text-sm">{t(`auth.login_description`)}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            {isInternalAuthEnabled() && (
              <>
                <FormInput
                  autoFocus
                  form={form}
                  id="email"
                  name={t(`common.fields.email.label`)}
                  placeholder={t(`common.fields.email.placeholder`)}
                  testId="form-login-input-email"
                />
                <FormPassword
                  form={form}
                  id="password"
                  name={t(`user.fields.password.label`)}
                  placeholder={t(`user.fields.password.placeholder`)}
                  testId="form-login-input-password"
                />
                <Button className="mt-4 w-full" type={"submit"} data-testid="form-login-button-submit">
                  {t(`auth.buttons.login`)}
                </Button>
              </>
            )}
          </CardContent>
          <CardFooter className="flex w-full flex-col gap-y-4 mt-4">
            {isGoogleAuthEnabled() && <GoogleSignInButton referralCode={referralCode} />}
            {isDiscordAuthEnabled() && (
              // A styled Link, not <Button render={<Link />}>: same reasoning as HelpHeader.
              <Link
                href={buildDiscordOAuthUrl()}
                className={buttonVariants({ variant: "outline", className: "w-full" })}
                data-testid="page-login-button-initial-login"
              >
                {t(`auth.buttons.login_with_discord`)}
              </Link>
            )}
            <div className="flex w-full flex-row justify-between">
              <Link
                href="#"
                className="flex w-full justify-start"
                onClick={() => setComponentType(AuthComponent.Register)}
              >
                {t(`auth.buttons.register`)}
              </Link>
              <Link
                href="#"
                className="flex w-full justify-end"
                onClick={() => setComponentType(AuthComponent.ForgotPassword)}
                data-testid="form-login-link-forgot-password"
              >
                {t(`auth.buttons.forgot_password`)}
              </Link>
            </div>
          </CardFooter>
        </form>
      </Form>
    </>
  );
}
