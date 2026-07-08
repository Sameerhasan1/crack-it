import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        syne: ["var(--font-syne)", "sans-serif"],
        dm: ["var(--font-dm-sans)", "sans-serif"],
        mono: ["var(--font-dm-mono)", "monospace"],
      },
      colors: {
        bg: "#0A0A0F",
        surface: "#13131A",
        surface2: "#1C1C27",
        border: "#2A2A3A",
        accent: "#7C6FFF",
        accent2: "#4EFFA0",
        muted: "#6B6B8A",
        danger: "#FF5B6B",
      },
      screens: {
        xs: "420px",
      },
    },
  },
  plugins: [],
};
export default config;
