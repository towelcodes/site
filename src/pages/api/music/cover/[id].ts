import { env } from "cloudflare:workers";

export const prerender = false;
const MALOJA_BASE = "https://maloja.towel.codes";

async function getMalojaUrl(id: string, opt: {
  albumtitle?: string;
  albumartist?: string;
}): Promise<string | null> {
  // album
  if (id.toLowerCase().startsWith("ml_a")) {
    return MALOJA_BASE + "/image?album_id=" + id.substring(4, id.length);
  }

  // not an album, get track info
  if (!opt) {
    console.error("maloja: could not get album data for track id " + id + " (missing metadata)");
    return null;
  }

  const res = await fetch(MALOJA_BASE + "/apis/mlj_1/albuminfo?" + new URLSearchParams({
    albumtitle: opt.albumtitle ?? "",
    albumartist: opt.albumartist ?? "",
  }).toString());
  if (!res.ok) {
    console.error("maloja: api request failed with "+res.status, res);
  }
  const data: { id: number } = await res.json();
  if (data) {
    return MALOJA_BASE + "/image?album_id=" + data.id;
  }

  return null;
}

export async function GET({ params, request }: Astro) {
  const id = <string> params.id;
  const key = `cover/${id}`;

  const { searchParams } = new URL(request.url);
  const albumtitle = searchParams.get("albumtitle");
  const albumartist = searchParams.get("albumartist");

  // cache hit?
  const cached = await env.site_cache.get(key);
  if (cached) {
    return new Response(cached.body, {
      headers: {
        "Content-Type": cached.httpMetadata?.contentType ?? "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  // cache miss
  // check cover type

  // T / track , A / album
  const url =
    id.toLowerCase().startsWith("ml_")
      ? (
        await getMalojaUrl(id, {
          albumtitle: albumtitle ?? undefined,
          albumartist: albumartist ?? undefined,
      })
      )
      : `https://coverartarchive.org/release/${params.id}/front-250`;

  if (!url) {
    return new Response("missing required", { status: 403 });
  }

  const res = await fetch(url);

  if (!res.ok) return new Response("not found", { status: 404 });

  const body = await res.arrayBuffer();
  await env.site_cache.put(key, body, {
    httpMetadata: { contentType: res.headers.get("content-type") ?? "image/jpeg" },
  });

  return new Response(body, {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
