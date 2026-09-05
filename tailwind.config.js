/** @type {import('tailwindcss').Config} */

/** Wraps a channel-triplet custom property so opacity modifiers keep working. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          0: token("surface-0"),
          1: token("surface-1"),
          2: token("surface-2"),
          3: token("surface-3"),
        },
        edge: {
          subtle: token("border-subtle"),
          strong: token("border-strong"),
        },
        content: {
          1: token("text-1"),
          2: token("text-2"),
          3: token("text-3"),
          onAccent: token("text-on-accent"),
        },
        accent: {
          50: token("accent-50"),
          100: token("accent-100"),
          200: token("accent-200"),
          300: token("accent-300"),
          400: token("accent-400"),
          500: token("accent-500"),
          600: token("accent-600"),
          700: token("accent-700"),
          800: token("accent-800"),
          900: token("accent-900"),
          DEFAULT: token("accent-400"),
        },
        hue: {
          violet: token("hue-violet"),
          sky: token("hue-sky"),
          amber: token("hue-amber"),
          rose: token("hue-rose"),
        },
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        raised: "var(--shadow-raised)",
        accent: "var(--shadow-accent)",
      },
      // Fluid type: no viewport unit alone, so text stays user-zoomable.
      fontSize: {
        xs: [
          "clamp(0.75rem, 0.73rem + 0.1vw, 0.8125rem)",
          { lineHeight: "1.5" },
        ],
        sm: [
          "clamp(0.8125rem, 0.79rem + 0.15vw, 0.875rem)",
          { lineHeight: "1.55" },
        ],
        base: [
          "clamp(0.9375rem, 0.91rem + 0.2vw, 1rem)",
          { lineHeight: "1.65" },
        ],
        lg: [
          "clamp(1.0625rem, 1.02rem + 0.25vw, 1.125rem)",
          { lineHeight: "1.6" },
        ],
        xl: [
          "clamp(1.125rem, 1.06rem + 0.35vw, 1.25rem)",
          { lineHeight: "1.45" },
        ],
        "2xl": [
          "clamp(1.3125rem, 1.2rem + 0.6vw, 1.5rem)",
          { lineHeight: "1.3" },
        ],
        "3xl": ["clamp(1.5rem, 1.3rem + 1vw, 1.875rem)", { lineHeight: "1.2" }],
        "4xl": [
          "clamp(1.875rem, 1.5rem + 1.9vw, 2.625rem)",
          { lineHeight: "1.12" },
        ],
      },
      maxWidth: {
        page: "var(--page-max)",
      },
      transitionTimingFunction: {
        out: "var(--ease-out)",
      },
      transitionDuration: {
        fast: "var(--duration-fast)",
        base: "var(--duration-base)",
        slow: "var(--duration-slow)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(0.5rem)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(1rem) scale(0.96)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-in": "fade-in var(--duration-base) var(--ease-out) both",
        "fade-in-up": "fade-in-up var(--duration-base) var(--ease-out) both",
        "toast-in": "toast-in var(--duration-base) var(--ease-out) both",
      },
    },
  },
  plugins: [],
};
