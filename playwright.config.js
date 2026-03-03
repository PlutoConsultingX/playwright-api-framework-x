import { defineConfig } from "@playwright/test";
import path from 'path';
import url from 'url';

const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  testDir: './WorkplaceAPI/nxFlow/tests',
  testMatch: '**/*.spec.js',
  timeout: 30000,
  retries: 0,

  use: {
    baseURL: process.env.BASE_URL,
    extraHTTPHeaders: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  },

  reporter: [
    ['html', { open: 'never' }],
    ['allure-playwright']
  ],

  metadata: {
    environment: process.env.ENV || "qa"
  },

  // ES module-compatible global setup path
  globalSetup: path.resolve(__dirname, './WorkplaceAPI/nxFlow/utils/globalSetup.js'),
});