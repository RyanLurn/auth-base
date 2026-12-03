import type { Log } from "@little-nebulae/log";

import { BaseLogger } from "@little-nebulae/log";
import { Logger as TsLogger } from "tslog";

class Logger extends BaseLogger {
  tsLogger: TsLogger<unknown>;

  constructor(
    tsLogger: TsLogger<unknown> = new TsLogger({
      type: import.meta.env.DEV ? "pretty" : "json",
    }),
  ) {
    super();
    this.tsLogger = tsLogger;
  }

  debug(log: Log<"debug">) {
    this.tsLogger.debug(log);
  }
  info(log: Log<"info">) {
    this.tsLogger.info(log);
  }
  warn(log: Log<"warn">) {
    this.tsLogger.warn(log);
  }
  error(log: Log<"error">) {
    this.tsLogger.error(log);
  }
  fatal(log: Log<"fatal">) {
    this.tsLogger.fatal(log);
  }
}

export const logger = new Logger();
