import rootConfig from '../tailwind.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  ...rootConfig,
  content: [
    './src/**/*.{astro,tsx,jsx,ts,js}',
    '../src/components/ui/**/*.{jsx,tsx,js}',
  ],
};
