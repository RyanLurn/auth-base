import type { AsyncResult, ResultDetails } from "@little-nebulae/core";

import {
  composeErrorMessage,
  createFailure,
  createSuccess,
  HTTP_HEADER_ENUM,
  UnexpectedError,
} from "@little-nebulae/core";
import { createServerOnlyFn } from "@tanstack/react-start";
import { parseCookies } from "better-auth/cookies";

import type { AuthUser } from "@/features/auth/types";

import {
  SESSION_DATA_COOKIE,
  SESSION_TOKEN_COOKIE,
} from "@/features/auth/constants";
import { UnauthenticatedError } from "@/features/auth/errors/unauthenticated";
import { authServer } from "@/features/auth/server";

export const serverGetAuthUser = createServerOnlyFn(
  async ({
    headers,
  }: {
    headers: Headers;
  }): AsyncResult<AuthUser, UnauthenticatedError | UnexpectedError> => {
    const cookieHeader = headers.get(HTTP_HEADER_ENUM.COOKIE);
    const cookieMap = parseCookies(cookieHeader ?? "");

    const details = {
      source: "src/features/auth/operations/server-get-user.ts",
      input: {
        hasSessionTokenCookie: cookieMap.has(SESSION_TOKEN_COOKIE),
        hasSessionDataCookie: cookieMap.has(SESSION_DATA_COOKIE),
      },
    } satisfies ResultDetails;

    try {
      const getSessionResult = await authServer.api.getSession({ headers });

      if (getSessionResult === null) {
        const unauthenticatedError = new UnauthenticatedError();
        return createFailure({ error: unauthenticatedError, ...details });
      }

      const data = getSessionResult.user;
      return createSuccess({ data, ...details });
    } catch (error) {
      const unexpectedError = new UnexpectedError({
        message: composeErrorMessage({ operation: "get user data" }),
        cause: error,
      });
      return createFailure({ error: unexpectedError, ...details });
    }
  },
);
