import {defineConfig} from 'astro/config'
import tailwind from '@tailwindcss/vite'
export default defineConfig({ site:'https://talknib.github.io', vite:{plugins:[tailwind()]}, devToolbar:{enabled:false} })