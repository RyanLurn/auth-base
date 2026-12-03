import type { DetailedAsyncResult } from "@little-nebulae/detailed-result";

import {
  createDetailedFailure,
  createDetailedSuccess,
} from "@little-nebulae/detailed-result";
import { composeErrorMessage, UnexpectedError } from "@little-nebulae/error";
import { getHeader } from "@little-nebulae/web-fetch";
import { createServerOnlyFn } from "@tanstack/react-start";
import { parseCookies } from "better-auth/cookies";

import type { UnauthenticatedErrorMeta } from "@/features/auth/errors/unauthenticated";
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
  }): DetailedAsyncResult<
    AuthUser,
    UnauthenticatedError | UnexpectedError<unknown, UnauthenticatedErrorMeta>
  > => {
    const cookieHeader = getHeader({ headers, name: "cookie" });
    const cookieMap = parseCookies(cookieHeader ?? "");
    const meta = {
      hasSessionTokenCookie: cookieMap.has(SESSION_TOKEN_COOKIE),
      hasSessionDataCookie: cookieMap.has(SESSION_DATA_COOKIE),
    } satisfies UnauthenticatedErrorMeta;

    const sharedDetails = {
      name: "serverGetAuthUser",
      source: "src/features/auth/operations/server-get-user.ts",
      input: meta,
    };

    const operation = "get user";

    try {
      const getSessionResult = await authServer.api.getSession({ headers });

      if (getSessionResult === null) {
        const unauthenticatedError = new UnauthenticatedError({
          message: composeErrorMessage({
            operation,
            reason: "empty or invalid session data",
          }),
          meta,
        });
        return createDetailedFailure({
          error: unauthenticatedError,
          details: { ...sharedDetails, output: unauthenticatedError },
        });
      }

      const data = getSessionResult.user;
      return createDetailedSuccess({
        data,
        details: { ...sharedDetails, output: data },
      });
    } catch (error) {
      const unexpectedError = new UnexpectedError({
        message: composeErrorMessage({ operation }),
        cause: error,
        meta,
      });
      return createDetailedFailure({
        error: unexpectedError,
        details: { ...sharedDetails, output: unexpectedError },
      });
    }
  },
);
