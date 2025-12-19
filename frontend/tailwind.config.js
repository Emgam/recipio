/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          light: '#FFF8DE',
          base: '#FFF2C6'
        },
        blue: {
          light: '#AAC4F5',
          base: '#8CA9FF'
        }
      }
    },
  },
}