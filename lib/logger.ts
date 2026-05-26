import { isProduction } from "@/lib/env";

export function logError(context: string, error: unknown): void {
  if (isProduction()) {
    console.error(`[${context}]`, error instanceof Error ? error.message : "Unknown error");
  } else {
    console.error(`[${context}]`, error);
  }
}

export function apiErrorMessage(error: unknown): string {
  if (!isProduction() && error instanceof Error) {
    return error.message;
  }
  return "Internal server error";
}
