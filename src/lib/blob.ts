/** The Vercel Blob token. Vercel names it BLOB_READ_WRITE_TOKEN unless the store was connected with a custom prefix
 *  (then it is <PREFIX>_READ_WRITE_TOKEN), so accept either. */
export function blobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  const key = Object.keys(process.env).find((k) => k.endsWith("_READ_WRITE_TOKEN") && process.env[k]);
  return key ? process.env[key] : undefined;
}

export function blobTokenNames(): string[] {
  return Object.keys(process.env).filter((k) => k.includes("BLOB") || k.endsWith("_READ_WRITE_TOKEN"));
}

/** Blob is usable when there is a token, or (newer stores) when the store is linked through OIDC: Vercel then sets
 *  BLOB_STORE_ID and the SDK gets its credentials from the deployment automatically. */
export function blobEnabled(): boolean {
  return Boolean(blobToken() || process.env.BLOB_STORE_ID);
}
