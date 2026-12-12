import { get } from "@vercel/blob";
import { blobToken } from "@/lib/blob";

// Serves listing photos from a private Blob store (public stores give direct URLs and never hit this route).
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = path.join("/");
  if (!pathname.startsWith("listings/")) return new Response("not found", { status: 404 });
  const token = blobToken();
  const res = await get(pathname, { access: "private", ...(token ? { token } : {}) }).catch(() => null);
  if (!res || res.statusCode !== 200 || !res.stream) return new Response("not found", { status: 404 });
  return new Response(res.stream, {
    headers: { "Content-Type": res.blob.contentType, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
