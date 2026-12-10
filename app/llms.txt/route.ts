import { buildLlmsTxt, indexedPages } from "@/lib/site-index";

/** /llms.txt: bản tóm tắt cho trợ lý AI, cùng danh sách trang với sitemap. */
export function GET() {
  return new Response(buildLlmsTxt(indexedPages()), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
