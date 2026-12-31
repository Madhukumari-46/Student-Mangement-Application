/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effcf9",
          100: "#d6f5f0",
          200: "#b0ebe3",
          300: "#79dcd0",
          400: "#3cc4b8",
          500: "#0f9a95",
          600: "#0d837f",
          700: "#0f6966",
          800: "#115352",
          900: "#124443",
          950: "#062a2a",
        },
      },
    },
  },
  plugins: [],
};
