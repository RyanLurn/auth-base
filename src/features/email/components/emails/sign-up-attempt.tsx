import { Link } from "react-email";

import { APP_NAME } from "@/config/constants";
import { env } from "@/config/env.server";
import { EmailLayout } from "@/features/email/components/layout";
import { EmailButton } from "@/features/email/components/ui/button";
import { EmailHeading } from "@/features/email/components/ui/heading";
import { EmailSeparator } from "@/features/email/components/ui/separator";
import { EmailText } from "@/features/email/components/ui/text";
import { Route as RequestPasswordResetRoute } from "@/routes/(auth)/request-password-reset";
import { Route as SignInRoute } from "@/routes/(auth)/sign-in";

type SignUpAttemptProps = {
  name?: string;
  /** Where the user can sign in to their existing account. */
  signInUrl?: string;
  /** Where the user can start a password reset. */
  requestPasswordResetUrl?: string;
};

export default function SignUpAttempt({
  name,
  signInUrl = `${env.BETTER_AUTH_URL}${SignInRoute.to}`,
  requestPasswordResetUrl = `${env.BETTER_AUTH_URL}${RequestPasswordResetRoute.to}`,
}: SignUpAttemptProps) {
  return (
    <EmailLayout
      preview={`Someone tried to sign up for ${APP_NAME} with your email`}
      footer="If this wasn't you, you can safely ignore this email. No changes were made to your account."
    >
      <EmailHeading>Someone tried to sign up with your email</EmailHeading>
      <EmailText muted>
        {name ? `Hi ${name}, we` : "We"} noticed an attempt to create a new{" "}
        {APP_NAME} account using your email address. Since you already have an
        account, nothing was created or changed.
      </EmailText>
      <EmailText muted>
        If this was you, just sign in below. If you've forgotten your password,
        you can{" "}
        <Link
          href={requestPasswordResetUrl}
          className="dark:text-dark-foreground text-foreground underline"
        >
          reset it
        </Link>
        .
      </EmailText>
      <EmailButton href={signInUrl}>Sign in</EmailButton>
      <EmailSeparator />
      <EmailText muted>
        If it wasn't you, no action is needed. Your account and password are
        unchanged. If you keep getting emails like this, consider resetting your
        password as a precaution.
      </EmailText>
    </EmailLayout>
  );
}

SignUpAttempt.PreviewProps = {
  name: "Ada",
  signInUrl: `${import.meta.env.BASE_URL}${SignInRoute.to}`,
  requestPasswordResetUrl: `${import.meta.env.BASE_URL}${RequestPasswordResetRoute.to}`,
} satisfies SignUpAttemptProps;
