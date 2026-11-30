import { EmailSchema } from "@little-nebulae/zod-schemas";
import { useSelector } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/features/auth/client";
import { useAppForm } from "@/lib/form/hooks";
import { Route as RequestPasswordResetCallbackRoute } from "@/routes/(auth)/request-password-reset/callback";
import { RedirectSearchParamSchema } from "@/utils/schemas/redirect";

export const Route = createFileRoute("/(auth)/request-password-reset/")({
  validateSearch: z.object({
    ...RedirectSearchParamSchema.shape,
    email: EmailSchema.optional().catch(undefined),
  }),
  component: RequestPasswordResetPage,
});

const RESEND_COOLDOWN_SECONDS = 30;

function RequestPasswordResetPage() {
  const { email: emailSearchParam, redirect } = Route.useSearch();

  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timeout = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timeout);
  }, [cooldown]);

  const requestPasswordResetForm = useAppForm({
    defaultValues: { email: emailSearchParam ?? "" },
    validators: { onSubmit: z.object({ email: EmailSchema }) },
    onSubmit: async ({ value }) => {
      try {
        // The onSubmit validator transforms email.
        // However, TanStack Form doesn't use the output of validators for the value.
        // So, we need to parse it again here to get the transformed email.
        const email = EmailSchema.parse(value.email);

        // Request password reset operation
        const { data, error } = await authClient.requestPasswordReset({
          email,
          redirectTo: `${RequestPasswordResetCallbackRoute.to}?${new URLSearchParams(redirect ? { email, redirect } : { email })}`,
        });

        // Handle success case
        if (data) {
          toast.add({
            type: "info",
            title: "Request sent",
            description: data.message,
          });
          setCooldown(RESEND_COOLDOWN_SECONDS);
          return;
        }

        // Handle error cases
        toast.add({
          type: "error",
          title: "Failed to request password reset",
          description: error.message,
        });
      } catch {
        // Handle catch-all error
        toast.add({
          type: "error",
          title: "Failed to request password reset",
          description:
            "Something went wrong. Please try again later or contact support.",
        });
      }
    },
  });

  const isSubmitting = useSelector(
    requestPasswordResetForm.store,
    (state) => state.isSubmitting,
  );

  return (
    <div className="flex size-full flex-col items-center justify-center">
      <Card className="w-full sm:max-w-sm">
        {/* Form card's header */}
        <CardHeader>
          <CardTitle className="text-xl">Request password reset</CardTitle>
          <CardDescription>
            Enter your email below to request password reset.
          </CardDescription>
        </CardHeader>
        {/* Form card's content */}
        <CardContent>
          {/* Form element */}
          <form
            id={requestPasswordResetForm.formId}
            onSubmit={(e) => {
              e.preventDefault();
              void requestPasswordResetForm.handleSubmit();
            }}
          >
            <FieldGroup>
              {/* Email field */}
              <requestPasswordResetForm.AppField
                name="email"
                validators={{
                  onChange: EmailSchema,
                }}
              >
                {({ TextField }) => (
                  <TextField
                    placeholder="youremail@example.com"
                    disabled={isSubmitting}
                    label="Email"
                    type="email"
                  />
                )}
              </requestPasswordResetForm.AppField>
            </FieldGroup>
          </form>
        </CardContent>
        {/* Form card's footer */}
        <CardFooter className="flex-col gap-y-2">
          {/* Submit button */}
          <requestPasswordResetForm.AppForm>
            <requestPasswordResetForm.SubmitButton
              allowPristineSubmit={!!emailSearchParam}
              submittingText="Sending request..."
              submitText={
                cooldown > 0 ? `Resend request in ${cooldown}s` : "Request"
              }
              className="w-full"
              disabled={cooldown > 0}
            />
          </requestPasswordResetForm.AppForm>
        </CardFooter>
      </Card>
    </div>
  );
}
