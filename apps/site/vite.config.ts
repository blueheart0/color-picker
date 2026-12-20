import { defineConfig } from "vite";

// SITE_BASE is set by the Pages workflow (e.g. /color-picker/).
export default defineConfig({ base: process.env.SITE_BASE ?? "/" });
