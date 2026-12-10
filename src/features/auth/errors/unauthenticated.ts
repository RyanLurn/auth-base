import { BaseError, composeErrorMessage } from "@little-nebulae/core";

import { UNAUTHENTICATED_ERROR_CODE } from "@/features/auth/constants";

export type UnauthenticatedErrorCode = typeof UNAUTHENTICATED_ERROR_CODE;

export class UnauthenticatedError extends BaseError<
  UnauthenticatedErrorCode,
  "Empty or invalid session data."
> {
  readonly code = UNAUTHENTICATED_ERROR_CODE;

  constructor() {
    super(
      composeErrorMessage({
        operation: "authenticate user",
        reason: "there were no valid session",
      }),
      "Empty or invalid session data.",
    );
    this.name = "UnauthenticatedError";
  }
}
