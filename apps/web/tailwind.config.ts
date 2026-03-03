import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          500: 'var(--brand-500)',
          600: 'var(--brand-600)',
        },
      },
      boxShadow: {
        panel: '0 12px 30px rgba(18, 120, 255, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
