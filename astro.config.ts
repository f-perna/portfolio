import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://perna.ca",
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
