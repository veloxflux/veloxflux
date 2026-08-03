import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#EDEEE7",
        paperdim: "#E2E4DA",
        ink: "#1B2320",
        inkdim: "#4B564F",
        gold: "#C99A3A",
        golddark: "#A87F2A",
        teal: "#2F6F5E",
        tealdim: "#DCE9E4",
        brick: "#A83A32",
        brickdim: "#F1DEDB",
        amber: "#C97A2B",
        amberdim: "#F4E3CE",
        line: "#CBCDC1",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        stamp: "3px",
      },
    },
  },
  plugins: [],
};
export default config;
