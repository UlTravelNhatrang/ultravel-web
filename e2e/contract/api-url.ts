/** ultravel-api thật mà test hợp đồng gọi tới. CI dựng API ở cổng này; chạy ở máy thì đặt CONTRACT_API_URL nếu khác. */
export const CONTRACT_API_URL = (process.env.CONTRACT_API_URL ?? "http://localhost:8080").replace(/\/$/, "");
