const BASE_URL = "https://ws.audioscrobbler.com/2.0";

interface LastfmTrackInfoResponse {
	track?: {
		album?: {
			image?: {
				"#text": string;
				size: string;
			}[];
		};
	};
}

export const onRequest: PagesFunction<Env> = async ({ env, params }) => {
	const key = `songs/${params.id}`;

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

	// cache miss — resolve the artwork url for this track via last.fm, then
	// download, store in R2, serve
	const apikey = env.LASTFM_KEY;
	const infoUrl = `${BASE_URL}/?method=track.getInfo&mbid=${params.id}&api_key=${apikey}&format=json`;
	const infoRes = await fetch(infoUrl);
	if (!infoRes.ok) return new Response("not found", { status: 404 });

	const info = (await infoRes.json()) as LastfmTrackInfoResponse;
	const images = info.track?.album?.image ?? [];
	// 174s ("large") is plenty for the 56px thumbnails; fall back down the list
	const bySize = (size: string) =>
		images.find((i) => i.size === size && i["#text"])?.["#text"];
	const imageUrl =
		bySize("large") ?? bySize("extralarge") ?? images.find((i) => i["#text"])?.["#text"];
	if (!imageUrl) return new Response("not found", { status: 404 });

	const imgRes = await fetch(imageUrl);
	if (!imgRes.ok) return new Response("not found", { status: 404 });

	const body = await imgRes.arrayBuffer();
	await env.site_cache.put(key, body, {
		httpMetadata: { contentType: imgRes.headers.get("content-type") ?? "image/jpeg" },
	});

	return new Response(body, {
		headers: {
			"Content-Type": imgRes.headers.get("content-type") ?? "image/jpeg",
			"Cache-Control": "public, max-age=31536000, immutable",
		},
	});
};
