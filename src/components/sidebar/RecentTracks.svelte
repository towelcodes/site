<script lang="ts">
    import { onMount } from "svelte";
    import { blur } from "svelte/transition";

    const MALOJA_API = "https://maloja.towel.codes/apis/mlj_1";

    interface MalojaTrack {
      artists: string[];
      title: string;
      album: {
        artists: string[];
        albumtitle: string;
      };
    }

    interface MalojaRanking {
      scrobbles: number;
      track: MalojaTrack;
      track_id: number;
      rank: number;
    }

    interface MalojaTracksResponse {
      status: string;
      list: MalojaRanking[];
    }

    // position a fixed popup so it never overflows the viewport; if it would go
    // past the right edge, align it fully to the left
    function keepInViewport(node: HTMLElement) {
        const group = node.parentElement;

        function update() {
            const trackRect = group!.getBoundingClientRect();
            const popupRect = node.getBoundingClientRect();
            // clientWidth excludes the scrollbar, so this is the real visible width
            const vw = document.documentElement.clientWidth;
            const vh = window.innerHeight;
            const margin = 8;

            let left = trackRect.left;
            let top = trackRect.bottom + 8;

            // if it would overflow the right edge, shift left just enough to fit
            if (left + popupRect.width > vw - margin) {
                left = vw - popupRect.width - margin;
            }
            if (left < margin) left = margin;

            // flip above the track if it would overflow the bottom
            if (top + popupRect.height > vh) {
                top = trackRect.top - popupRect.height - 8;
            }
            if (top < 0) top = 0;

            node.style.left = `${left}px`;
            node.style.top = `${top}px`;
        }

        // measure once the popup is actually visible (after a frame so it's laid
        // out); ResizeObserver is unreliable for the display:none -> visible jump
        function onEnter() {
            requestAnimationFrame(update);
        }

        group?.addEventListener("mouseenter", onEnter);
        window.addEventListener("resize", update);

        return {
            destroy() {
                group?.removeEventListener("mouseenter", onEnter);
                window.removeEventListener("resize", update);
            },
        };
    }

    let rankings: MalojaRanking[] = $state([]);
    let scrobbleCount = $state(0);
    const oneWeekAgo = new Date(Date.now() - (1000*60*60*24*7)).toISOString().split("T")[0].replaceAll("-", "/");

    async function loadSongs() {
      const res = await fetch(MALOJA_API + "/charts/tracks?" + new URLSearchParams({
        from: oneWeekAgo,
      }));
      if (!res.ok) {
          console.error(res);
          return;
      }
      const data = (await res.json()) as MalojaTracksResponse;
      rankings = data.list.slice(0, 5);
    }

    async function loadScrobbles() {
      const malojaRes = await fetch(MALOJA_API + "/numscrobbles?" + new URLSearchParams({
        from: oneWeekAgo,
      }).toString());
      if (!malojaRes.ok) {
          console.error(malojaRes);
          return;
      }
      const scrobbleData = (await malojaRes.json()) as {
        status: string;
        amount: number;
      };
      console.log(scrobbleData);
      scrobbleCount = scrobbleData.amount;
    }

    // load data
    onMount(async () => {
      await loadSongs();
     await loadScrobbles();
    });
</script>

<div>
    <div class="text-ctp-subtext0">listened to
        <span class="text-ctp-text font-bold">{scrobbleCount}</span>
        tracks
        in the past week
    </div>

    <div class="text-ctp-subtext0">top tracks</div>

    <div class="w-xs h-16 bg-ctp-surface0 border-ctp-surface0 border-4 rounded">
        {#if rankings.length === 0}
            <div
                class="flex h-full items-center px-2 font-pixel text-ctp-subtext0"
            >
                nothing here currently
            </div>
        {:else}
            <div
                class="inline-flex items-center justify-center gap-2 h-full w-max"
            >
                {#each rankings as ranking, i}
                    <div
                        class="group relative shrink-0 flex gap-1 border-0 border-ctp-surface1 hover:border-2 transition ease-out"
                        transition:blur={{ duration: 200 }}
                    >
                        <div class="hover:scale-125 transition ease-out">
                            <img
                                src={`/api/music/cover/ml_t${ranking.track_id}?albumtitle=${ranking.track.album.albumtitle}&albumartist=${ranking.track.album.artists[0]}`}
                                alt={ranking.track.title}
                                class="h-14 w-14 overflow-clip transition-opacity opacity-0 bg-ctp-crust"
                                onload={(e) => {
                                    e.currentTarget.classList.replace(
                                        "opacity-0",
                                        "opacity-100",
                                    );
                                }}
                                />
                        </div>
                        <div
                            use:keepInViewport
                            class="hidden group-hover:flex items-center gap-1 fixed w-min text-nowrap text-tiny bg-ctp-surface2 px-1"
                        >
                            <div class="bg-ctp-surface1 rounded h-max text-sm px-1">
                                #{i+1}
                            </div>
                            <div class="grow">
                                <div class="leading-2.5">
                                    {ranking.track.title}
                                </div>
                                <div class="text-ctp-subtext0">
                                    {#each ranking.track.artists as artist, i}
                                        {artist}{ranking.track.artists.length > 1 && i < ranking.track.artists.length ? "," : ""}
                                    {/each}
                                </div>
                            </div>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>
