import { defineCollection } from "astro:content";
import { type Loader } from "astro/loaders";
import { z } from "astro/zod";

const COLLECTION_MBID = "ac967ecd-6461-4f18-889e-bd84a75d82fc";

interface MusicbrainzResponse {
  "release-count": number;
  releases: MusicbrainzRelease[];
}

interface MusicbrainzRelease {
  id: string;
  title: string;
  date: string;
  "artist-credit": {
    name: string;
  }[];
}

const musicLoader: Loader = {
  name: "music-loader",
  async load({ store, parseData, generateDigest }) {
    const url = `https://musicbrainz.org/ws/2/release?inc=artist-credits&collection=${COLLECTION_MBID}`;
    const headers = {
      "User-Agent": "towel.codes/0.1.0 (tea@towel.codes)",
      "Accept": "application/json",
    };

    // retry because musicbrainz api sucks
    let res: MusicbrainzResponse | undefined;
    for (let attempt = 0; attempt < 5; attempt++) {
      if (attempt > 0) {
        await new Promise((resolve) => setTimeout(resolve, 2 ** (attempt - 1) * 1000));
      }
      try {
        const response = await fetch(url, { headers });
        if (!response.ok) continue;
        const data = (await response.json()) as MusicbrainzResponse;
        if (Array.isArray(data.releases)) {
          res = data;
          break;
        }
      } catch {
        // network error, try again
      }
    }
    if (!res) {
      throw new Error("musicbrainz did not return releases after 5 attempts");
    }
    console.log(res);

    const releases = res.releases;
    for (const release of releases) {
      let artist = "";
      for (const [key, value] of release["artist-credit"].entries()) {
        artist += (key == 0 ? "" : ", ") + value.name;
      }

      const data = {
        title: release.title,
        artist: artist,
        date: release.date,
        cover: `/api/music/cover/${release.id}`,
      };
      store.set({
        id: release.id,
        data,
        digest: generateDigest(JSON.stringify(data)),
      })
    }
  }
};

const music = defineCollection({
  loader: musicLoader,
  schema: z.object({
    title: z.string(),
    artist: z.string(),
    date: z.string(),
    cover: z.string(),
  }),
});

export const collections = { music };
