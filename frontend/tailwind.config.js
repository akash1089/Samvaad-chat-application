/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14142B",
          700: "#1E1E3F",
          600: "#292955",
        },
        paper: "#FBF7F0",
        saffron: {
          DEFAULT: "#E8873A",
          600: "#D6722A",
        },
        plum: {
          DEFAULT: "#6C4AB6",
          600: "#5B3A9E",
        },
        vaad: {
          teal: "#2FA88C",
        },
        charcoal: "#22223B",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Manrope'", "sans-serif"],
      },
      boxShadow: {
        bubble: "0 1px 2px rgba(20, 20, 43, 0.08)",
        panel: "0 8px 30px rgba(20, 20, 43, 0.12)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
        "bubble-in": {
          "0%": { opacity: "0", transform: "translateY(6px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        wave: {
          "0%, 60%, 100%": { transform: "scaleY(0.4)" },
          "30%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.6s cubic-bezier(0.2, 0.6, 0.4, 1) infinite",
        "bubble-in": "bubble-in 0.22s ease-out",
        wave: "wave 1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
