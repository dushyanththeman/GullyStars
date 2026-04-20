import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        "accent-green": "var(--accent-green)",
        "accent-orange": "var(--accent-orange)",
        "accent-purple": "var(--accent-purple)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        border: "var(--border)",
        "sport-cricket": "var(--sport-cricket)",
        "sport-football": "var(--sport-football)",
        "sport-basketball": "var(--sport-basketball)",
      },
      borderRadius: {
        radius: "var(--radius)",
        "radius-lg": "var(--radius-lg)",
      },
      fontFamily: {
        display: ["Bebas Neue", "cursive"],
        sans: ["DM Sans", "sans-serif"],
      },
      maxWidth: {
        mobile: "390px",
      },
      keyframes: {
        "pulse-dark": {
          "0%, 100%": { background: "var(--surface)" },
          "50%": { background: "var(--surface-2)" },
        },
      },
      animation: {
        "pulse-dark": "pulse-dark 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
