import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  timeout: 30000,
  retries: 1,
  testDir: './tests', // fallback directory for standalone tests
  use: {
    baseURL: process.env.TARGET_ENV_URL || 'https://qa-assignment-omega.vercel.app/',
    headless: false,
    trace: 'on',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
reporter: [
  ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ['allure-playwright'],
],
  projects: [
  {
    name: 'setup',
    testMatch: /.*\.setup\.ts/,
  },
  {
    name: 'Chromium',
    testDir: './tests/e2e',
    use: { channel: 'chrome' },
  },
  {
    name: 'Firefox',
    testDir: './tests/e2e',
    use: { browserName: 'firefox' },
  },
  {
    name: 'WebKit',
    testDir: './tests/e2e',
    use: { browserName: 'webkit' },
  },
  {
    name: 'Client-API',
    testDir: './tests/api',
  },
],
});
