import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        bg: '#070A1A',
        panel: '#131935',
        accent: '#4D7CFE',
        soft: '#B7C4FF'
      }
    }
  },
  plugins: []
};

export default config;
