import { defineConfig } from "@playwright/test";
import { CONTRACT_API_URL } from "./e2e/contract/api-url";

// Test hợp đồng với ultravel-api THẬT (e2e/contract/). API phải đang chạy ở CONTRACT_API_URL, với CORS_ORIGINS có
// http://localhost:3101. CI dựng API bằng Dockerfile của nó (job "contract" ở .github/workflows/ci.yml).
// Chạy ở máy: npm run e2e:contract
const PORT = 3101;
const BASE_URL = `http://localhost:${PORT}`;
/** next build mất 1–3 phút trước khi server lên. */
const SERVER_START_TIMEOUT_MS = 300_000;

export default defineConfig({
  testDir: "e2e/contract",
  outputDir: ".screenshots/contract-results",
  forbidOnly: Boolean(process.env.CI),
  // Không chạy lại: API thật có rate limit và dữ liệu ghi thật, chạy lại không làm test bớt chập chờn.
  retries: 0,
  // Một worker: thứ tự request (và IP giả trong spec) cố định.
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: BASE_URL,
    channel: "chrome",
    locale: "vi-VN",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: SERVER_START_TIMEOUT_MS,
    env: { NEXT_PUBLIC_API_URL: CONTRACT_API_URL },
  },
});
