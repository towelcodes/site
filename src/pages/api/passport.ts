import { env } from "cloudflare:workers";

export const prerender = false;
const USER_ID = "6eacba1c-0fe2-45a0-a856-352bb310d350";
const ENDPOINT = "https://passportdex.com/api/passport-data";

// min
const CACHE_EXPIRY = 60;

async function fetchAndStore(): Promise<Response> {
  const url = ENDPOINT + "?" + new URLSearchParams({
    user_id: USER_ID,
    games_sort: "rating",
    games_order: "desc",
    movies_sort: "rating",
    movies_order: "desc",
    books_sort: "rating",
    books_order: "desc",
    music_sort: "rating",
    music_order: "desc",
  }).toString();
  const res = await fetch(url, {
    headers: {
      "User-Agent": "towel.codes/0.1.0",
      "Accept": "application/json",
      "Referer": "https://passportdex.com/teatowel",
    }
  });

  if (!res.ok) {
    return new Response(JSON.stringify({
      message: "upstream API returned an error",
      response: await res.text(),
    }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      status: 502
    });
  }

  const text = await res.text();

  // store in cache
  await env.api_cache.put("passport", text, {
    metadata: Date.now(),
  })

  return new Response(text, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    }
  });
}

export async function GET({ params, request }: Astro) {
  // check cache
  // metadata: unix time created
  const { value, metadata } = await env.api_cache.getWithMetadata("passport");
  if (!metadata || !value || (Date.now() - <number> metadata) > 1000 * 60 * CACHE_EXPIRY) {
    return await fetchAndStore();
  }

  return new Response(value, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    }
  });
}
