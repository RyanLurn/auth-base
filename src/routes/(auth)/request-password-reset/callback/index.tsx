import { EmailSchema, NonEmptyStringSchema } from "@little-nebulae/zod-schemas";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { BASE_ERROR_CODES } from "better-auth";
import { Link2Off } from "lucide-react";
import { z } from "zod";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RedirectSearchParamSchema } from "@/utils/schemas/redirect";

export const Route = createFileRoute(
  "/(auth)/request-password-reset/callback/",
)({
  validateSearch: z.xor([
    z.object({
      ...RedirectSearchParamSchema.shape,
      email: EmailSchema.optional().catch(undefined),
      token: NonEmptyStringSchema,
    }),
    z.object({
      ...RedirectSearchParamSchema.shape,
      email: EmailSchema.optional().catch(undefined),
      error: z.literal(BASE_ERROR_CODES.INVALID_TOKEN.code),
    }),
  ]),
  beforeLoad: ({ search }) => {
    if ("token" in search) {
      throw redirect({ to: "/reset-password", search });
    }
    return search;
  },
  component: RequestPasswordResetCallbackPage,
});

function RequestPasswordResetCallbackPage() {
  const { email, redirect } = Route.useRouteContext();

  return (
    <div className="flex size-full items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mb-2 flex size-12 items-center justify-center justify-self-center rounded-full bg-muted text-muted-foreground">
            <Link2Off className="size-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-xl">This link is invalid</CardTitle>
          <CardDescription className="text-balance">
            The request password reset link you entered doesn't exist or has
            expired. Request a new one to continue.
          </CardDescription>
        </CardHeader>

        <CardFooter className="flex-col gap-2">
          <Link
            to="/request-password-reset"
            search={{ email, redirect }}
            className={buttonVariants({ className: "w-full" })}
          >
            Request a new link
          </Link>
          <Link
            to="/sign-in"
            search={{ redirect }}
            className={buttonVariants({ variant: "link", size: "sm" })}
          >
            Back to sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
