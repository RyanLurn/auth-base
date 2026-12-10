import type { FlatError } from "@little-nebulae/error";
import type {
  AsyncEncodedResult,
  SuperJSONResultOf,
} from "@little-nebulae/superjson";

import { createJsonFailure } from "@little-nebulae/result";
import { createEncodedSuccess } from "@little-nebulae/superjson";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";

import type { UnauthenticatedErrorCode } from "@/features/auth/errors/unauthenticated";
import type { AuthUser } from "@/features/auth/types";
import type { ShareableLogData } from "@/lib/logger";
import type { DefaultFlatError } from "@/lib/result";

import { serverGetAuthUser } from "@/features/auth/operations/server-get-user";
import { logger } from "@/lib/logger";
import { defaultJsonFailure } from "@/lib/result";
import { superjsonCodec } from "@/lib/superjson";

export const getAuthUser = createServerFn().handler(
  async (): AsyncEncodedResult<
    SuperJSONResultOf<AuthUser>,
    FlatError<UnauthenticatedErrorCode> | DefaultFlatError
  > => {
    const sharedLogData = {
      name: "getAuthUser",
      context: {
        who: "A client",
        didWhat: "requests user data",
        atWhen: Date.now(),
      },
      source: "src/features/auth/operations/get-user.ts",
      input: "Request's headers",
    } satisfies ShareableLogData;

    const headers = getRequestHeaders();
    const getUserResult = await serverGetAuthUser({ headers });
    if (getUserResult.success) {
      const encodeResult = superjsonCodec.encode({
        input: getUserResult.data,
      });
      if (encodeResult.success) {
        const encodedData = encodeResult.data;
        logger.info({
          ...sharedLogData,
          output: encodedData,
          children: {
            type: "sequential",
            list: [getUserResult.details],
          },
        });
        return createEncodedSuccess(encodedData);
      }
      logger.error({
        ...sharedLogData,
        output: 
      })
      return defaultJsonFailure;
    }

    const getUserError = getUserResult.error;
    if (getUserError.code === "UNAUTHENTICATED_ERROR") {
      return createJsonFailure({
        code: getUserError.code,
        message: "You are unauthenticated. Please sign in to continue.",
        meta: null,
      } satisfies FlatError<UnauthenticatedErrorCode>);
    }
    return defaultJsonFailure;
  },
);
