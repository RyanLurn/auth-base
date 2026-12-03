import { BaseError, composeErrorMessage } from "@little-nebulae/error";

import { UNAUTHENTICATED_ERROR_CODE } from "@/features/auth/constants";

export type UnauthenticatedErrorCode = typeof UNAUTHENTICATED_ERROR_CODE;

export class UnauthenticatedError extends BaseError<
  UnauthenticatedErrorCode,
  "No valid session."
> {
  readonly name = "UnauthenticatedError";
  readonly code = UNAUTHENTICATED_ERROR_CODE;

  constructor() {
    super({
      message: composeErrorMessage({
        operation: "authenticate user",
        reason: "empty or invalid session data",
      }),
      cause: "No valid session.",
      meta: null,
    });
  }
}
