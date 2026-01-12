/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'coral-red': '#FF6B6B',
        'mint-green': '#4ECDC4',
        'text-primary': '#1A1A1A',
        'text-secondary': '#666666',
        'card': '#F5F5F5',
      },
      borderRadius: {
        'clay-sm': '12px',
        'clay-md': '16px',
        'clay-lg': '20px',
      },
    },
  },
  plugins: [],
}
