import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1320",
        blue: "#006EC9",
        canvas: "#F7F9FC",
        secondary: "#6B778C",
        border: "#E7ECF2"
      },
      fontFamily: {
        sans: ["Montserrat", "Arial", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
