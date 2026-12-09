// @ts-check
import { defineConfig, envField } from "astro/config";
import svelte from "@astrojs/svelte";
import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  integrations: [svelte()],

  outDir: "./dist/client",

  env: {
    schema: {
      BASE_GITHUB: envField.string({
        context: "client",
        access: "public",
        default: "https://github.com/towelcodes/site",
      }),
      COMMIT_HASH: envField.string({
        context: "client",
        access: "public",
        default: "unknown",
      }),
      COMMIT_TIME: envField.number({
        context: "client",
        access: "public",
        default: 0,
      }),
      COMMIT_MSG: envField.string({
        context: "client",
        access: "public",
        default: "no message",
      }),
      PROD: envField.string({
        context: "client",
        access: "public",
        default: "true",
      }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare(),
});
