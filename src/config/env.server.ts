import { EmailSchema, NonEmptyStringSchema } from "@little-nebulae/zod-schemas";
import { LogLevel } from "tslog";
import { z } from "zod";

function BetterAuthSecretSchema<TVersion extends number>({
  version,
}: {
  version: TVersion;
}) {
  return z
    .base64()
    .min(32)
    .transform((value) => ({ version, value }));
}

const EnvSchema = z.object({
  POSTGRESQL_CONNECTION_STRING: NonEmptyStringSchema,
  BETTER_AUTH_SECRET_VERSION_1: BetterAuthSecretSchema({ version: 1 }),
  BETTER_AUTH_URL: z.url(),
  EMAIL_FROM: EmailSchema,
  RESEND_API_KEY: z.templateLiteral(["re_", NonEmptyStringSchema]),
  ETHEREAL_USER: NonEmptyStringSchema.optional(),
  ETHEREAL_PASS: NonEmptyStringSchema.optional(),
  MIN_LOG_LEVEL_DEV: z.enum(LogLevel).default(LogLevel.DEBUG),
  MIN_LOG_LEVEL_PROD: z.enum(LogLevel).default(LogLevel.WARN),
});

export const env = EnvSchema.parse(process.env);
