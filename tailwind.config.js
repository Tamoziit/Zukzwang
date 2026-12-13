/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-sans)"],
        "sans-medium": ["var(--font-sans-medium)"],
        "sans-semibold": ["var(--font-sans-semibold)"],
        "sans-bold": ["var(--font-sans-bold)"],
      },
      colors: {
        paper: "var(--color-paper)",
        surface: "var(--color-surface)",
        "surface-elevated": "var(--color-surface-elevated)",
        underlay: "var(--color-underlay)",
        border: "var(--color-border)",
        "border-hard": "var(--color-border-hard)",

        ink: "var(--color-ink)",
        "ink-dim": "var(--color-ink-dim)",
        "ink-ghost": "var(--color-ink-ghost)",
        "ink-soft": "var(--color-ink-soft)",
        "ink-dark": "var(--color-ink-dark)",

        "grove-950": "var(--color-grove-950)",
        "grove-800": "var(--color-grove-800)",
        "grove-600": "var(--color-grove-600)",
        "grove-400": "var(--color-grove-400)",

        "sea-700": "var(--color-sea-700)",
        "sea-500": "var(--color-sea-500)",
        "sea-300": "var(--color-sea-300)",

        "abyss-900": "var(--color-abyss-900)",
        "abyss-700": "var(--color-abyss-700)",
        "abyss-500": "var(--color-abyss-500)",
        "abyss-300": "var(--color-abyss-300)",

        gamboge: "var(--color-gamboge)",
        "chrome-600": "var(--color-chrome-600)",
        "chrome-400": "var(--color-chrome-400)",
        "chrome-200": "var(--color-chrome-200)",

        "board-light": "var(--color-board-light)",

        brand: "var(--color-brand)",
        cta: "var(--color-cta)",
        accent: "var(--color-accent)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        destructive: "var(--color-destructive)",
      },
    },
  },
  plugins: [],
};
