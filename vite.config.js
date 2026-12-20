import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import istanbul from 'vite-plugin-istanbul'

export default defineConfig({
    plugins: [
        react(),
        istanbul({
            include: ['src/**/*'],
            exclude: ['node_modules', 'cypress', 'src/mocks/**', 'src/**/*.test.{js,jsx}'],
            extension: ['.js', '.jsx'],
            requireEnv: true
        })
    ],
    test: {
        environment: 'jsdom',
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html'],
            include: ['src/**/*.{js,jsx}'],
            exclude: [
                'src/main.jsx',
                'src/mocks/**',
                'src/**/*.test.{js,jsx}'
            ]
        }
    }
})