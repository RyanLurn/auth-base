import { EmailSchema } from "@little-nebulae/zod-schemas";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { RedirectSearchParamSchema } from "@/utils/schemas/redirect";

export const Route = createFileRoute("/(auth)/request-password-reset/")({
  validateSearch: z.object({
    ...RedirectSearchParamSchema.shape,
    email: EmailSchema.optional().catch(undefined),
  }),
  component: RequestPasswordResetPage,
});

function RequestPasswordResetPage() {
  return <div>Hello "/(auth)/request-password-reset/"!</div>;
}
