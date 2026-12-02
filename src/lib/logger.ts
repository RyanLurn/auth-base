import type { Log } from "@little-nebulae/log";

import { Logger } from "@little-nebulae/log";
import { Logger as TsLogger } from "tslog";

class AppLogger extends Logger {
  tsLogger: TsLogger<unknown>;

  constructor(
    tsLogger: TsLogger<unknown> = new TsLogger({
      type: import.meta.env.DEV ? "pretty" : "json",
    }),
  ) {
    super();
    this.tsLogger = tsLogger;
  }

  info(log: Log) {
    this.tsLogger.info(log);
  }
  warn(log: Log) {
    this.tsLogger.warn(log);
  }
  error(log: Log) {
    this.tsLogger.error(log);
  }
  fatal(log: Log) {
    this.tsLogger.fatal(log);
  }
}

export const logger = new AppLogger();
