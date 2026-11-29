import { EmailSchema } from "@little-nebulae/zod-schemas";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { useAppForm } from "@/lib/form/hooks";
import { RedirectSearchParamSchema } from "@/utils/schemas/redirect";

export const Route = createFileRoute("/(auth)/request-password-reset/")({
  validateSearch: z.object({
    ...RedirectSearchParamSchema.shape,
    email: EmailSchema.optional().catch(undefined),
  }),
  component: RequestPasswordResetPage,
});

function RequestPasswordResetPage() {
  const { email = "", redirect } = Route.useSearch();

  const requestPasswordResetForm = useAppForm({
    defaultValues: { email },
    validators: { onSubmit: z.object({ email: EmailSchema }) },
  });

  return <div>Hello "/(auth)/request-password-reset/"!</div>;
}
