import { defineConfig } from 'cypress'
import codeCoverageTask from '@cypress/code-coverage/task'

export default defineConfig({
    e2e: {
        baseUrl: 'http://localhost:5174',
        specPattern: 'cypress/e2e/**/*.cy.{js,jsx}',
        setupNodeEvents(on, config) {
            codeCoverageTask(on, config)
            return config
        }
    }
})