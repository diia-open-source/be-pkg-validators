import { defineProject } from 'vitest/config'

const timeout = 60 * 1000

export default defineProject({
    test: {
        env: {
            NODE_ENV: 'test',
        },
        projects: [
            {
                extends: true,
                test: {
                    name: 'unit',
                    include: ['tests/unit/**/*.spec.ts'],
                    typecheck: {
                        enabled: true,
                        include: ['tests/unit/**/*.spec-d.ts'],
                        tsconfig: 'tests/tsconfig.json',
                    },
                },
            },
        ],
        clearMocks: true,
        restoreMocks: true,
        mockReset: true,
        globals: true,
        testTimeout: timeout,
        hookTimeout: timeout,
        exclude: ['node_modules', 'dist'],
    },
})
