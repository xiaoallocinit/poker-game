/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'poker-red': '#DC143C',
        'poker-black': '#2C2C2C',
        'table-green': '#0D5F2F',
      }
    },
  },
  plugins: [],
}
