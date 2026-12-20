/** Every failed call ends up as one of these. `code` comes from the API, or is "network". */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fields: string[] = [],
  ) {
    super(code);
    this.name = "ApiError";
  }
}

export function networkError() {
  return new ApiError(0, "network");
}

type ErrorBody = { code?: string; fields?: { field: string }[] };

/** Returns the data of a successful call and throws an ApiError for any other. */
export async function unwrap<T>(
  call: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await call.catch((cause: unknown) => {
    throw cause instanceof ApiError ? cause : networkError();
  });
  if (!response.ok) {
    const body = (typeof error === "object" && error !== null ? error : {}) as ErrorBody;
    throw new ApiError(
      response.status,
      body.code ?? "unknown",
      body.fields?.map((item) => item.field),
    );
  }
  return data as T;
}
