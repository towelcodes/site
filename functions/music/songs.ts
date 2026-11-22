const USER_ID = "teatowels";
const BASE_URL = "https://ws.audioscrobbler.com/2.0";

interface LastfmTrack {
	name: string;
	mbid: string;
	playcount: string;
	url: string;
	artist: {
		name: string;
	};
}

interface LastfmTopTracksResponse {
	toptracks?: {
		track: LastfmTrack[];
	};
}

interface TopTrack {
	name: string;
	artist: string;
	mbid: string;
	playcount: number;
	url: string;
}

const JSON_HEADERS = {
	"Content-Type": "application/json",
	"Access-Control-Allow-Origin": "*",
};

export const onRequest: PagesFunction<Env> = async (context) => {
	const maxAge = 3600;
	const apikey = context.env.LASTFM_KEY;
	const cacheKey = `lastfm toptracks ${USER_ID} 7day`;

	const cached = await context.env.api_cache.get(cacheKey);
	if (cached) {
		return new Response(cached, { headers: JSON_HEADERS });
	}

	const url = `${BASE_URL}/?method=user.gettoptracks&user=${USER_ID}&period=7day&limit=5&api_key=${apikey}&format=json`;
	const res = await fetch(url);
	if (!res.ok) {
		console.error(res);
		return new Response(await res.text(), { status: 502, headers: JSON_HEADERS });
	}
	const data = (await res.json()) as LastfmTopTracksResponse;
	if (!data.toptracks) {
		console.error(data);
		return new Response(JSON.stringify(data), { status: 502, headers: JSON_HEADERS });
	}

	const tracks: TopTrack[] = data.toptracks.track.map((t) => ({
		name: t.name,
		artist: t.artist.name,
		mbid: t.mbid ?? "",
		playcount: parseInt(t.playcount) || 0,
		url: t.url,
	}));

	const body = JSON.stringify({ tracks });
	await context.env.api_cache.put(cacheKey, body, { expirationTtl: maxAge });

	return new Response(body, { headers: JSON_HEADERS });
};
