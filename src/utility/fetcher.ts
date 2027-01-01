export class HttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Request failed with status ${status}`)
    this.status = status
  }
}

export function shouldRetryOnError(error: unknown) {
  return (
    !(error instanceof HttpError) ||
    error.status >= 500 ||
    error.status === 429 ||
    error.status === 408
  )
}

export async function fetcher<T>(url: string, data?: unknown): Promise<T> {
  const response = await fetch(
    url,
    data === undefined
      ? undefined
      : {
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
          body: JSON.stringify(data),
        }
  )
  if (!response.ok) throw new HttpError(response.status)
  return response.json()
}
