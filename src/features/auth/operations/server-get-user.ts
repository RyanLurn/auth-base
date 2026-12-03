import type { DetailedAsyncResult } from "@little-nebulae/detailed-result";

import {
  createDetailedFailure,
  createDetailedSuccess,
} from "@little-nebulae/detailed-result";
import { composeErrorMessage, UnexpectedError } from "@little-nebulae/error";
import { getHeader } from "@little-nebulae/web-fetch";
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
  }): DetailedAsyncResult<AuthUser, UnauthenticatedError | UnexpectedError> => {
    const cookieHeader = getHeader({ headers, name: "cookie" });
    const cookieMap = parseCookies(cookieHeader ?? "");

    const sharedDetails = {
      name: "serverGetAuthUser",
      source: "src/features/auth/operations/server-get-user.ts",
      input: {
        hasSessionTokenCookie: cookieMap.has(SESSION_TOKEN_COOKIE),
        hasSessionDataCookie: cookieMap.has(SESSION_DATA_COOKIE),
      },
    };

    try {
      const getSessionResult = await authServer.api.getSession({ headers });

      if (getSessionResult === null) {
        const unauthenticatedError = new UnauthenticatedError();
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
        message: composeErrorMessage({ operation: "get user data" }),
        cause: error,
        meta: null,
      });
      return createDetailedFailure({
        error: unexpectedError,
        details: { ...sharedDetails, output: unexpectedError },
      });
    }
  },
);
