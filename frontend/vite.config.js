import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            '/accounts': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/wellness': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/journal': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/counselling': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/resources': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/administration': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
            '/fund': {
                target: 'http://localhost:8000',
                changeOrigin: true,
            },
        },
    },
});