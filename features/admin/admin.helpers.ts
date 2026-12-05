import * as v from "valibot";

/**
 * Extracts a safe, user-facing error message from repository or database errors.
 */
export function getAdminActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof v.ValiError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (typeof error === "object" && error !== null) {
    const code = "code" in error ? (error as { code?: unknown }).code : undefined;
    if (code === "23505") {
      return "A user with this phone number or email already exists.";
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
