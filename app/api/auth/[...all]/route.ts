import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/services/auth/auth";
import { createLogger } from "@/services/logging/logging";

const handler = toNextJsHandler(auth);

function withAuthLogging(method: "GET" | "POST", fn: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    const path = new URL(request.url).pathname;
    const log = createLogger("auth", "anonymous");

    log.debug("Auth API request received", { method, path });

    try {
      const response = await fn(request);

      if (response.status >= 500) {
        log.error("Auth API request failed", undefined, { method, path, status: response.status });
      } else if (response.status >= 400) {
        log.warn("Auth API request rejected", { method, path, status: response.status });
      } else {
        log.debug("Auth API request completed", { method, path, status: response.status });
      }

      return response;
    } catch (error) {
      log.error("Unhandled error in Auth API handler", error, { method, path });
      throw error;
    }
  };
}

export const GET = withAuthLogging("GET", handler.GET);
export const POST = withAuthLogging("POST", handler.POST);
