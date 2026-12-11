import { describe, expect, it } from "vitest";
import { OG_IMAGE } from "@/content/og-image";
import { openGraph } from "./open-graph";

describe("openGraph", () => {
  it("trang không có ảnh riêng nhận ảnh mặc định 1200×630 kèm chữ thay thế", () => {
    expect(openGraph({ title: "T", description: "D" })).toEqual({
      title: "T",
      description: "D",
      images: [{ url: OG_IMAGE.path, width: 1200, height: 630, alt: OG_IMAGE.alt }],
    });
    expect(openGraph({ title: "T", description: "D", images: [] }).images).toHaveLength(1);
  });

  it("trang có ảnh riêng giữ ảnh của mình, giữ url và type", () => {
    expect(
      openGraph({ title: "T", description: "D", url: "/", type: "website", images: ["https://a.vn/x.jpg"] }),
    ).toEqual({ title: "T", description: "D", url: "/", type: "website", images: ["https://a.vn/x.jpg"] });
  });
});
