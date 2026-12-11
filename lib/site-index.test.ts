import { describe, expect, it } from "vitest";
import { DESTINATIONS, destinationPath } from "@/content/destinations";
import { LICH_TRINH_3N2D } from "@/content/posts/lich-trinh-nha-trang-3-ngay-2-dem";
import { SONG_XANH_CAFE } from "@/content/reviews/song-xanh-cafe";
import { homeJsonLd } from "./json-ld";
import { POSTS, postPath, postsForDestination } from "./posts";
import { listReviews, reviewCrumbs, reviewPath } from "./reviews";
import { LEGACY_DEMO, ROUTES } from "./routes";
import { buildLlmsTxt, indexedPages } from "./site-index";
import { SITE_URL, absUrl } from "./site";

describe("indexedPages", () => {
  const paths = indexedPages().map((p) => p.path);

  it("có trang chủ, mọi bài viết và mọi review", () => {
    expect(paths).toContain("/");
    for (const p of POSTS) expect(paths).toContain(postPath(p));
    for (const r of listReviews()) expect(paths).toContain(reviewPath(r));
  });

  it("không có điểm đến chưa có bài (trang mỏng, noindex)", () => {
    const thin = DESTINATIONS.filter((d) => postsForDestination(d.slug).length === 0);
    expect(thin.length).toBeGreaterThan(0);
    for (const d of thin) expect(paths).not.toContain(destinationPath(d));
  });

  it("đường dẫn nội bộ, không trùng, không có anchor", () => {
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) {
      expect(p.startsWith("/")).toBe(true);
      expect(p).not.toContain("#");
    }
  });

  it("ngày cập nhật ở dạng ISO yyyy-mm-dd", () => {
    for (const p of indexedPages()) if (p.lastModified) expect(p.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("buildLlmsTxt", () => {
  it("mở đầu bằng tên site và tóm tắt, link là URL tuyệt đối", () => {
    const txt = buildLlmsTxt([{ path: ROUTES.guides, title: "Cẩm nang", section: "main" }]);
    expect(txt.startsWith("# Ultravel\n\n> ")).toBe(true);
    expect(txt).toContain(`- [Cẩm nang](${SITE_URL}${ROUTES.guides})`);
  });

  it("bỏ nhóm không có trang", () => {
    const txt = buildLlmsTxt([{ path: "/", title: "Trang chủ", section: "main" }]);
    expect(txt.match(/^## /gm)).toHaveLength(1);
  });
});

describe("absUrl", () => {
  it("ghép đường dẫn tương đối, giữ nguyên URL tuyệt đối", () => {
    expect(absUrl("/cam-nang")).toBe(`${SITE_URL}/cam-nang`);
    expect(absUrl("cam-nang")).toBe(`${SITE_URL}/cam-nang`);
    expect(absUrl("https://example.com/a")).toBe("https://example.com/a");
  });
});

describe("reviewCrumbs", () => {
  it("chỉ link tới trang có thật và kết thúc ở chính bài review", () => {
    const r = listReviews()[0];
    const crumbs = reviewCrumbs(r);
    expect(crumbs[0].path).toBe("/");
    expect(crumbs.at(-1)?.path).toBe(reviewPath(r));
    const known = new Set([...indexedPages().map((p) => p.path), ...DESTINATIONS.map(destinationPath)]);
    for (const c of crumbs) expect(known.has(c.path)).toBe(true);
  });
});

describe("homeJsonLd", () => {
  it("có Organization và WebSite với URL tuyệt đối", () => {
    const [org, site] = homeJsonLd();
    expect(org).toMatchObject({
      "@type": "Organization",
      url: SITE_URL,
      logo: absUrl("/assets/ultravel-icon-512.png"),
    });
    expect(site).toMatchObject({ "@type": "WebSite", url: SITE_URL });
  });
});

describe("đường dẫn mẫu ghi sẵn trong ROUTES", () => {
  it("khớp đường dẫn thật của review và bài viết mẫu", () => {
    expect(ROUTES.sampleReview).toBe(reviewPath(SONG_XANH_CAFE));
    expect(ROUTES.samplePost).toBe(postPath(LICH_TRINH_3N2D));
  });
});

describe("link nội bộ trong nội dung", () => {
  it("mọi link [chữ](/đường-dẫn) trong bài viết và review trỏ tới trang có thật", () => {
    const known = new Set([...indexedPages().map((p) => p.path), ...DESTINATIONS.map(destinationPath), LEGACY_DEMO]);
    const text = JSON.stringify([POSTS, listReviews()]);
    const links = [...text.matchAll(/\]\((\/[^)#?\s]*)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(known, link).toContain(link);
  });
});
