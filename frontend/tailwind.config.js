export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(214 20% 86%)",
        background: "hsl(210 30% 98%)",
        foreground: "hsl(222 35% 12%)",
        primary: "hsl(170 72% 28%)",
        accent: "hsl(37 88% 52%)",
        muted: "hsl(215 18% 45%)"
      }
    }
  },
  plugins: []
};
