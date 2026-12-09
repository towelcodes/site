import { env } from "cloudflare:workers";

export const prerender = false;
const USER_ID = "6086";
const BASE_URL = "https://kamai.tachi.ac/api/v1";

// min
const CACHE_EXPIRY = 60 * 24;

async function fetchAndStore(): Promise<Response> {
  const apikey = env.KAMAITACHI_KEY;
  const url = `${BASE_URL}/users/${USER_ID}/games/sdvx/scores/recent`;

  const res = await fetch(url, {
      headers: {
        "User-Agent": "towel.codes/0.1.0",
        "Accept": "application/json",
        "Authorization": `Bearer ${apikey}`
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
  await env.api_cache.put("kamaitachi", text, {
    metadata: Date.now(),
  })

  return new Response(text, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    }
  });
}

export async function GET(_: Astro) {
  // check cache
  // metadata: unix time created
  const { value, metadata } = await env.api_cache.getWithMetadata("kamaitachi");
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
