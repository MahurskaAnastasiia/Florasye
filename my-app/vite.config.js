import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import istanbul from 'vite-plugin-istanbul';

export default defineConfig({
    plugins: [react(),
        istanbul({
        include: 'src/**/*',
        exclude: ['node_modules', 'cypress/**', '**/*.cy.*'],
        extension: ['.js', '.jsx', '.ts', '.tsx'],
    }),],
    server: {
        port: 5173,
        open: true,
    },
});