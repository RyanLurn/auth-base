import { type } from "arktype";
import { LogLevel } from "tslog";

function BetterAuthSecretSchema<TVersion extends number>({
  version,
}: {
  version: TVersion;
}) {
  return type("string.base64 >= 32").pipe((value) => ({ version, value }));
}

const LOG_LEVEL_TUPLE = [
  LogLevel.DEBUG,
  LogLevel.ERROR,
  LogLevel.FATAL,
  LogLevel.INFO,
  LogLevel.SILLY,
  LogLevel.TRACE,
  LogLevel.WARN,
] as const;

const EnvSchema = type({
  POSTGRESQL_CONNECTION_STRING: "string.nonblank",
  BETTER_AUTH_SECRET_VERSION_1: BetterAuthSecretSchema({ version: 1 }),
  BETTER_AUTH_URL: "string.url",
  EMAIL_FROM: "string.email",
  RESEND_API_KEY: "string.nonblank",
  "ETHEREAL_USER?": "string.nonblank | undefined",
  "ETHEREAL_PASS?": "string.nonblank | undefined",
  MIN_LOG_LEVEL_DEV: type
    .enumerated(...LOG_LEVEL_TUPLE)
    .default(LogLevel.DEBUG),
  MIN_LOG_LEVEL_PROD: type
    .enumerated(...LOG_LEVEL_TUPLE)
    .default(LogLevel.WARN),
});

export const env = EnvSchema.assert(process.env);
