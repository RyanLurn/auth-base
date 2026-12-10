import type { LogDetails } from "@little-nebulae/log";
import type { SuperJSONResult } from "@little-nebulae/superjson";
import type { Except, JsonValue } from "type-fest";

import { generateLogId, LOG_LEVEL_ENUM } from "@little-nebulae/log";
import { Logger as TsLogger } from "tslog";

import { env } from "@/config/env.server";

export type LogData = Except<
  LogDetails<JsonValue | SuperJSONResult>,
  "id" | "level"
>;

class Logger {
  tsLogger: TsLogger<unknown>;

  constructor(
    tsLogger: TsLogger<unknown> = new TsLogger({
      minLevel: import.meta.env.PROD
        ? env.MIN_LOG_LEVEL_PROD
        : env.MIN_LOG_LEVEL_DEV,
      type: import.meta.env.DEV ? "pretty" : "json",
    }),
  ) {
    this.tsLogger = tsLogger;
  }

  debug(logData: LogData) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.DEBUG,
      ...logData,
    } satisfies LogDetails;

    this.tsLogger.debug(log);
  }

  info(logData: LogData) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.INFO,
      ...logData,
    } satisfies LogDetails;

    this.tsLogger.info(log);
  }

  warn(logData: LogData) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.WARN,
      ...logData,
    } satisfies LogDetails;

    this.tsLogger.warn(log);
  }

  error(logData: LogData) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.ERROR,
      ...logData,
    } satisfies LogDetails;

    this.tsLogger.error(log);
  }

  fatal(logData: LogData) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.FATAL,
      ...logData,
    } satisfies LogDetails;

    this.tsLogger.fatal(log);
  }
}

export const logger = new Logger();
