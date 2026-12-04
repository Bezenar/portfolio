import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// TODO : EXTRACT TO UTILS IN PACKAGES
const port = JSON.parse(readFileSync('./package.json', 'utf-8')).app_meta_data.devPort;

export default defineConfig({
    base: '/',
    resolve: {
        alias: {
            '@atoms': fileURLToPath(new URL('./src/components/atoms', import.meta.url)),
            '@molecules': fileURLToPath(new URL('./src/components/molecules', import.meta.url)),
            '@constants': fileURLToPath(new URL('./src/constants.ts', import.meta.url)),
            '@registers': fileURLToPath(new URL('./src/registers', import.meta.url)),
            '@utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
        },
    },
    server: {
        port: port,
        strictPort: true,
    },
});
