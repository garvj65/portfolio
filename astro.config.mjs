import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

// Never hard-code the domain: SITE_URL switches it from the vercel.app address to garvj.dev.
export default defineConfig({
  site: process.env.SITE_URL || "https://garvj-portfolio.vercel.app",
  output: "static",
  adapter: vercel(),
});
