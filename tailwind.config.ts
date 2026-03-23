import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "card-black": "#0a0a0a",
        "card-white": "#f5f0e8",
        "accent-red": "#c0392b",
        "accent-gold": "#d4a017",
        "bg-dark": "#111111",
        "ui-gray": "#2a2a2a",
      },
      fontFamily: {
        card: ["Special Elite", "cursive"],
        mono: ["Space Mono", "monospace"],
      },
      aspectRatio: {
        card: "2.5 / 3.5",
      },
    },
  },
  plugins: [],
};

export default config;
