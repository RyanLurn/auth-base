import { Logger } from "tslog";

export const tsLogger = new Logger({
  type: import.meta.env.DEV ? "pretty" : "json",
});
