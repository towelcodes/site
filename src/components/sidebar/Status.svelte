<script lang="ts">
    import { onMount } from "svelte";
    import { blur, fade } from "svelte/transition";
    import {
        defaultLanyardResponse,
        type Activity,
        type LanyardResponse,
        type Spotify,
        type WebsocketData,
        type WebsocketHello,
        type NowPlayingResponse,
    } from "./activity_types";

    // using lanyard API
    const uid = "951330347541491802";

    let presence_data = $state(defaultLanyardResponse);
    let online_status = $derived(presence_data.discord_status);
    let online = $derived(online_status !== "offline");
    let activities: Activity[] | undefined = $derived(presence_data.activities);
    let listening_to_spotify = $derived(presence_data.listening_to_spotify);
    let spotify = $derived(presence_data.spotify);

    let last_check = 0;
    function updateFromMusicbrainz() {
        if (listening_to_spotify || !online) return;
        fetch("/api/music/nowplaying").then((res) => {
            last_check = Date.now();
            const data = res.json() as Promise<NowPlayingResponse>;
            data.then((d) => {
                if (d.payload.count == 0) {
                    spotify = undefined;
                    return;
                }
                const song = d.payload.listens[0].track_metadata;
                spotify = {
                    artist: song.artist_name,
                    song: song.track_name,
                    album: song.release_name,
                };
            });
        });
    }
    $effect(updateFromMusicbrainz);
    setTimeout(updateFromMusicbrainz, 1000 * 60); // check every minute

    onMount(async () => {
        let heartBeating = false;

        // connect to the websocket
        const socket = new WebSocket("wss://api.lanyard.rest/socket");
        socket.addEventListener("message", (e) => {
            const data = JSON.parse(e.data) as WebsocketData;
            switch (data.op) {
                case 0:
                    const t = data.t!;
                    if (t == "INIT_STATE") {
                        const update = data.d as any;
                        presence_data = update[uid] as LanyardResponse;
                        break;
                    } else if (t == "PRESENCE_UPDATE") {
                        presence_data = data.d as LanyardResponse;
                    }
                    break;
                case 1: // hello
                    if (heartBeating) break;

                    socket.send(
                        JSON.stringify({
                            op: 2,
                            d: { subscribe_to_ids: [uid] },
                        }),
                    );
                    const d = data.d as WebsocketHello;
                    setInterval(
                        () => socket.send(JSON.stringify({ op: 3 })),
                        d.heartbeat_interval,
                    );
                    heartBeating = true;
                    break;
                default:
                    console.warn("unknown op:", data.op);
            }
        });
    });
</script>

<div class="flex flex-col gap-2 overflow-clip">
    {#each activities as activity}
        {#if activity.name == "Custom Status"}
            <blockquote class="italic text-ctp-subtext0 pl-2 border-l-2 border-ctp-surface0">
                "{activity.state}"
            </blockquote>
        {/if}
    {/each}

    {#key online_status}
        <div class="w-min px-2 flex" transition:fade={{ duration: 200 }}>
            <svg
                class="w-3 h-3 self-center mr-2 transition-colors"
                class:fill-ctp-green={online}
                class:fill-ctp-surface0={!online}
                viewBox="0 0 12 12"
                xmlns="http://www.w3.org/2000/svg"
            >
                <circle cx="6" cy="6" r="6" />
            </svg>
            {online_status}
        </div>
    {/key}

    {#if spotify}
        <div transition:fade={{ duration: 200 }}>
            <div class="relative flex flex-row items-center gap-2">
                <img src={spotify.album_art_url ?? "/placeholder.webp"} alt="" class="h-8 rounded" />
                <div>
                    <div class="text-ctp-subtext0">listening to</div>
                    {#key spotify.song}
                        <div
                            transition:blur={{ duration: 200 }}
                        >
                            {spotify!.song}
                            <span class="text-ctp-subtext0">-</span>
                            {spotify!.artist}
                        </div>
                    {/key}
                </div>
            </div>
        </div>
    {/if}

    <div>
        {#each activities as activity}
            {#if activity.name != "Spotify" && activity.name != "Custom Status"}
                <div transition:fade={{ duration: 200 }}>
                    <div class="relative">
                        <div class="text-ctp-subtext0">playing
                            <span class="text-ctp-text">{activity.name}</span>
                        </div>
                        <blockquote class="text-ctp-subtext0 pl-2 border-l-2 border-ctp-surface0">
                            {activity.state}
                        </blockquote>
                    </div>
                </div>
            {/if}
        {/each}
    </div>
</div>
