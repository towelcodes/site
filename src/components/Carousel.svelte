<script lang="ts">
    import { HoverTilt } from "hover-tilt";
    import { blur } from "svelte/transition";
    import type { MediaItem, PassportResponse } from "./lib/passport";
    import { onMount } from "svelte";

    let titles: MediaItem[] = $state([]);

    async function load() {
      const res = await (await fetch("/api/passport")).json() as PassportResponse;
      res.games.entries.slice(0, 16).forEach((entry) => {
        titles.push(entry.media_items);
      });
    }

    let hovering: MediaItem | undefined = $state(undefined);
    let animation = $state("playing");
    let unpauseTimeout: number | undefined = undefined;

    let position = $state({
      top: 0,
      left: 0,
    });
    let base_dimensions = $state({
      width: 0,
      height: 0,
    })

    function hover(e: MouseEvent, i: number) {
      unpauseTimeout ? clearTimeout(unpauseTimeout) : null;
      animation = "paused";
      hovering = titles[i];
      const el = e.target as HTMLElement;
      const rect = el.getBoundingClientRect();
      base_dimensions = {
        width: rect.width,
        height: rect.height,
      };
      position = {
        top: rect.top,
        left: rect.left
      };
    }

    function leave() {
      hovering = undefined;
      unpauseTimeout = <number> <unknown> setTimeout(() => animation = "playing", 400); // TODO ramp up
    }

    // FIXME this should be at page load instead
    onMount(async () => {
      await load();
    })
</script>

<div class="w-full h-40 relative">
    <div>
        {#if hovering}
                <div class="fixed z-50 transition duration-600 hover:scale-125 ease-in-out"
                    style:top="{position.top}px"
                    style:left="{position.left}px"
                    style:width="{base_dimensions.width}px"
                    style:height="{base_dimensions.height}px"
                    onmouseleave={(_) => leave()} role="tooltip">
                    <HoverTilt class="rounded relative">
                        <figure>
                            <img src={hovering.cover_image_url} alt={hovering.name} class="h-full rounded" />
                        </figure>

                        <div class="absolute z-10 origin-top-left top-1 left-full ml-2" transition:blur={{duration: 400}}>
                            <p class="text-lg text-ctp-text bg-ctp-surface0 px-2">{hovering.name}</p>
                        </div>
                    </HoverTilt>
                </div>
        {/if}
    </div>

    <div class="overflow-hidden w-full h-full flex gap-2 relative">
        <div class="h-full flex shrink-0 items-start justify-around gap-2 animate-scroll"
            transition:blur={{duration: 200}}
            style="animation-play-state: {animation}; animation-duration: {titles.length * 2}s;">
            {#each titles as title, i}
                <img src={title.cover_image_url} alt={title.name} onmouseenter={(e => hover(e, i))} class="rounded h-full" />
            {/each}
        </div>
        <div class="h-full flex shrink-0 justify-around items-start gap-2 animate-scroll"
            transition:blur={{duration: 200}}
            style="animation-play-state: {animation}; animation-duration: {titles.length * 2}s;"
            aria-hidden="true">
            {#each titles as title, i}
                <img src={title.cover_image_url} alt={title.name} onmouseenter={(e => hover(e, i))} class="rounded h-full" />
            {/each}
        </div>
    </div>
</div>
