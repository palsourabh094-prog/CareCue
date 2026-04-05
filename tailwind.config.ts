import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        purple: {
          DEFAULT: "#534AB7",
          light: "#EEEDFE",
          mid: "#7F77DD",
          dark: "#26215C",
        },
        teal: {
          DEFAULT: "#1D9E75",
          light: "#E1F5EE",
          mid: "#5DCAA5",
          dark: "#04342C",
        },
        neutral: {
          dark: "#1C1C1E",
          mid: "#6B6B6B",
          light: "#F5F4F0",
        },
        border: "rgba(0,0,0,0.08)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["12px", { lineHeight: "1.5" }],
        sm: ["13px", { lineHeight: "1.5" }],
        base: ["14px", { lineHeight: "1.6" }],
        md: ["16px", { lineHeight: "1.5" }],
        lg: ["18px", { lineHeight: "1.5" }],
        xl: ["20px", { lineHeight: "1.4" }],
        "2xl": ["24px", { lineHeight: "1.3" }],
        "3xl": ["32px", { lineHeight: "1.2" }],
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        "2xl": "32px",
        "3xl": "48px",
      },
      borderRadius: {
        card: "16px",
        input: "10px",
        btn: "12px",
        modal: "20px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)",
        elevated: "0 8px 32px rgba(0,0,0,0.10)",
      },
      transitionDuration: {
        DEFAULT: "150ms",
      },
      keyframes: {
        "bounce-dot": {
          "0%, 80%, 100%": { transform: "translateY(0)" },
          "40%": { transform: "translateY(-6px)" },
        },
        pulseBorder: {
          "0%, 100%": { borderColor: "rgba(83, 74, 183, 0.4)" },
          "50%": { borderColor: "rgba(83, 74, 183, 1)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "brief-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "bounce-dot": "bounce-dot 1.2s ease-in-out infinite",
        "pulse-border": "pulseBorder 2s ease-in-out infinite",
        "fade-up": "fade-up 250ms ease-out forwards",
        "brief-in": "brief-in 350ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
