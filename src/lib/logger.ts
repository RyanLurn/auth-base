import type { Log } from "@little-nebulae/log";
import type { Except } from "type-fest";

import { generateLogId, LOG_LEVEL_ENUM } from "@little-nebulae/log";
import { Logger as TsLogger } from "tslog";

import { env } from "@/config/env.server";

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

  debug(logData: Except<Log, "id" | "level">) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.DEBUG,
      ...logData,
    } satisfies Log;

    this.tsLogger.debug(log);
  }

  info(logData: Except<Log, "id" | "level">) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.INFO,
      ...logData,
    } satisfies Log;

    this.tsLogger.info(log);
  }

  warn(logData: Except<Log, "id" | "level">) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.WARN,
      ...logData,
    } satisfies Log;

    this.tsLogger.warn(log);
  }

  error(logData: Except<Log, "id" | "level">) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.ERROR,
      ...logData,
    } satisfies Log;

    this.tsLogger.error(log);
  }

  fatal(logData: Except<Log, "id" | "level">) {
    const log = {
      id: generateLogId(),
      level: LOG_LEVEL_ENUM.FATAL,
      ...logData,
    } satisfies Log;

    this.tsLogger.fatal(log);
  }
}

export const logger = new Logger();
