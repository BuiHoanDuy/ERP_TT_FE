export function extractErrorMessage(
  error: unknown,
  fallback = "Có lỗi xảy ra"
): string {
  if (!error) return fallback;

  if (typeof error === "string") return error || fallback;

  if (typeof error === "object") {
    const anyError = error as any;

    // RTK Query FetchBaseQueryError shape
    if ("status" in anyError) {
      const data = anyError?.data as any;
      if (data && typeof data === "object") {
        if (typeof data.message === "string" && data.message)
          return data.message;
        if (typeof data.error === "string" && data.error) return data.error;
      }
      if (typeof anyError.error === "string" && anyError.error)
        return anyError.error;
      if (typeof anyError.status === "number")
        return `Error ${anyError.status}`;
    }

    // Generic JS/Serialized-like error
    if (typeof anyError.message === "string" && anyError.message)
      return anyError.message;
  }

  try {
    return String(error) || fallback;
  } catch {
    return fallback;
  }
}
