import type {
  DetailedSuperJSONResult,
  SuperJSONResult,
} from "@little-nebulae/superjson";
import type { JsonValue } from "type-fest";
import type { JSONType } from "zod";

export type JsonSafe =
  | JsonValue
  | JSONType
  | SuperJSONResult
  | DetailedSuperJSONResult<unknown>;
