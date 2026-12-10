import { defineConfig } from "@playwright/test";

// Test giao diện thật trên Chrome cài sẵn (không tải trình duyệt riêng), chạy trên BẢN BUILD: đúng mã sẽ deploy,
// và không phải biên dịch từng trang lúc chạy. Chạy: npm run e2e
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
/** next build mất 1–3 phút trước khi server lên. */
const SERVER_START_TIMEOUT_MS = 300_000;
/** Phải trùng FAKE_API_URL trong e2e/lead-form.spec.ts. */
const FAKE_API_URL = "http://localhost:3199";

export default defineConfig({
  testDir: "e2e",
  // Test hợp đồng cần ultravel-api thật: chạy riêng bằng playwright.contract.config.ts.
  testIgnore: "contract/**",
  outputDir: ".screenshots/e2e-results",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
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
    // Dùng lại server đang chạy thì có thể đang test nhầm dev server: luôn tự bật bản build.
    reuseExistingServer: false,
    timeout: SERVER_START_TIMEOUT_MS,
    // API giả: e2e chặn mọi request tới địa chỉ này bằng page.route, không cần chạy ultravel-api thật.
    env: { NEXT_PUBLIC_API_URL: FAKE_API_URL },
  },
});
