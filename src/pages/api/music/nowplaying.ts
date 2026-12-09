import { env } from "cloudflare:workers";

export const prerender = false;
const USER_ID = "teatowel";
const BASE_URL = "https://api.listenbrainz.org";

export async function GET(_: Astro) {
  const maxAge = 30;
  const apikey = env.LISTENBRAINZ_KEY;
  const url = `${BASE_URL}/1/user/${USER_ID}/playing-now`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Token ${apikey}`
    },
  });

  return res;
}
