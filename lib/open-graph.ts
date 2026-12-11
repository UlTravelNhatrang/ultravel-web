import type { Metadata } from "next";
import { OG_IMAGE } from "@/content/og-image";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

export interface OpenGraphInput {
  title: string;
  description: string;
  url?: string;
  type?: "website" | "article";
  /** Ảnh riêng của trang (ảnh bìa bài viết, ảnh địa điểm). Không có thì dùng ảnh mặc định của site. */
  images?: string[];
}

/**
 * `openGraph` cho metadata của một trang. Next thay **cả khối** `openGraph` của trang cha khi trang con khai báo
 * khối riêng, nên ảnh mặc định đặt ở layout hay `app/opengraph-image.*` không tới được các trang này: mọi trang đi
 * qua hàm này để luôn có ảnh khi chia sẻ lên Zalo, Facebook.
 */
export function openGraph({ images, ...rest }: OpenGraphInput): OpenGraph {
  return {
    ...rest,
    images:
      images && images.length > 0
        ? images
        : [{ url: OG_IMAGE.path, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: OG_IMAGE.alt }],
  };
}
