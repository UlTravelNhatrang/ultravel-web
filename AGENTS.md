# Hướng dẫn cho AI agent: Ultravel Web

Quy tắc chung cho mọi AI agent (và người) làm việc trong repo này. Quy tắc riêng của công nghệ đang dùng nằm ở mục "Quy tắc của stack".

## Đọc trước khi làm

| Khi làm việc về                                                        | Đọc                                  |
| ---------------------------------------------------------------------- | ------------------------------------ |
| **Quy chuẩn code (bắt buộc)**                                          | `docs/06-quy-chuan-code.md`          |
| **Sổ tay lỗi thường gặp (đọc trước khi làm)**                          | `docs/09-loi-thuong-gap.md`          |
| **Nhật ký yêu cầu thay đổi (ghi mỗi yêu cầu mới)**                     | `docs/10-nhat-ky-yeu-cau.md`         |
| Nhánh Git, commit, PR, phát hành                                       | `docs/11-quy-trinh-git.md`           |
| **Quy chuẩn bảo mật (bắt buộc)**                                       | `docs/13-quy-chuan-bao-mat.md`       |
| Kiến trúc app, nội dung, dữ liệu từ API, cache, triển khai             | `docs/stack/kien-truc.md`            |
| **TypeScript, ESLint, React (bắt buộc)**                               | `docs/stack/quy-chuan-typescript.md` |
| **Quy chuẩn frontend (bắt buộc khi làm giao diện)**                    | `docs/stack/quy-chuan-frontend.md`   |
| **Quy chuẩn hiệu năng (bắt buộc khi tối ưu hoặc thêm trang/thư viện)** | `docs/stack/quy-chuan-hieu-nang.md`  |
| **Quy chuẩn SEO và GEO (bắt buộc khi thêm/sửa trang công khai)**       | `docs/stack/quy-chuan-seo.md`        |
| Bảo mật khi triển khai: header, CSP, biến `NEXT_PUBLIC_*`              | `docs/stack/bao-mat.md`              |
| **Lỗi thường gặp của stack (đọc trước khi làm)**                       | `docs/stack/loi-thuong-gap.md`       |

## Lệnh

Lệnh của dự án **không** ghi cứng ở đây mà nằm trong `stack.json`:

| Khóa               | Việc                                                                 |
| ------------------ | -------------------------------------------------------------------- |
| `commands.install` | Cài đặt                                                              |
| `commands.dev`     | Chạy ở máy                                                           |
| `commands.check`   | Format + lint + typecheck + test. **PHẢI xanh trước khi báo "xong"** |
| `commands.e2e`     | Test đầu cuối (khi dự án có)                                         |

Đọc `stack.json` để biết lệnh thật trước khi chạy. Không tự đoán lệnh.

Lệnh git:

```bash
node scripts/git-flow.mjs start <loại> <tên>   # tạo nhánh từ staging
node scripts/git-flow.mjs ship                 # đẩy nhánh + mở/cập nhật PR vào staging
node scripts/git-flow.mjs release              # mở PR staging → main
```

## Nhật ký yêu cầu (bắt buộc)

Mỗi khi người dùng yêu cầu thay đổi (tính năng, giao diện, nghiệp vụ, thương hiệu, quy trình): **thêm một dòng vào đầu bảng `docs/10-nhat-ky-yeu-cau.md` trước khi làm** (trạng thái `đang làm`), làm xong thì cập nhật trạng thái, nhánh và kết quả. Quy tắc ghi ở đầu file đó.

## Quy tắc bắt buộc

**Kiến trúc** (Functional Core / Imperative Shell, chia theo tính năng, chi tiết ở `docs/06`):

- Quy tắc nghiệp vụ là hàm thuần (không I/O, không đọc giờ hệ thống bên trong), có unit test.
- Vỏ ngoài lo I/O theo thứ tự: kiểm quyền → validate input → đọc dữ liệu → gọi hàm thuần → ghi (transaction nếu nhiều lệnh ghi) → audit.
- Code của một tính năng nằm cùng một chỗ, không gom theo loại file.

**Hàm:** tối đa 3 tham số (nhiều hơn thì dùng object), không dùng tham số cờ boolean, mỗi hàm làm một việc, return sớm, số "ma thuật" phải đặt tên.

**Đặt tên:** code bằng tiếng Anh; chữ hiển thị và comment nghiệp vụ bằng tiếng Việt; file `kebab-case`.

**Kiểu dữ liệu:** không ép kiểu hay dùng cú pháp "cho qua" để né lỗi của trình kiểm tra kiểu. Sửa đúng gốc lỗi.

**Dữ liệu:** mọi thay đổi schema đều qua migration; migration an toàn theo kiểu expand → contract; nhiều lệnh ghi thì dùng transaction; không nối chuỗi để tạo truy vấn.

**Bảo mật** (chi tiết ở `docs/13`): mọi thao tác đều kiểm tra quyền ở server; mọi input đều được validate; không trả dữ liệu cá nhân khi không cần; thao tác nhạy cảm ghi audit; secret **không bao giờ** nằm trong code hay commit.

**Comment:** giải thích _vì sao_, không giải thích _làm gì_. Không để code đã comment lại.

## Quy tắc của stack

Stack: một app Next.js (App Router, bản mới), npm, TypeScript strict, Tailwind, Prettier, ESLint (typescript-eslint `strictTypeChecked` + `eslint-config-next`), Vitest cho logic thuần, Playwright e2e trên bản build. Deploy kiểu Next thông thường (Node server hoặc static). Không có database trong app: dữ liệu đến từ `content/` hoặc API backend riêng.

### Đọc docs của Next trước khi viết code Next

Bản Next mới có **thay đổi phá vỡ** (API, quy ước file, cache) so với những gì AI đã học. Trước khi viết hoặc sửa code dùng API của Next (route, metadata, cache, ảnh, font, proxy, server action), đọc hướng dẫn tương ứng trong `node_modules/next/dist/docs/` và để ý thông báo deprecated. Khối `nextjs-agent-rules` ở cuối file do `next dev` tự thêm vào `AGENTS.md`: giữ nguyên và commit cùng thay đổi. Không chép nguyên dấu mở của khối vào chỗ khác trong file (`docs/stack/loi-thuong-gap.md` W10).

### Lệnh

```bash
npm install             # cài đặt (CI dùng npm ci)
npm run dev             # dev server, mở bằng http://localhost:3000 (không dùng 127.0.0.1)
npm run build           # bản production
npm run start           # chạy bản build
npm run format          # Prettier ghi đè
npm run lint            # ESLint có kiểm tra kiểu
npm run typecheck       # next typegen + tsc --noEmit
npm run test            # Vitest
npm run check           # format:check + lint + typecheck + test. PHẢI xanh trước khi báo "xong"
npm run e2e             # Playwright trên bản build
```

### Cấu trúc

```
app/              Chỉ routing: page.tsx, layout.tsx, metadata, sitemap, robots. Mỏng, ghép component
components/ui/    Tầng 1. Khối dựng chung (Photo, Section, Breadcrumb…), không biết nội dung trang nào
components/<khu>/ Tầng 2. Khối theo khu vực (layout/, home/, post/…), nhận dữ liệu qua props
content/          Dữ liệu trang và MỌI chữ hiển thị (*.ts có kiểu), thay bằng CMS/API thì giữ nguyên props
lib/              Helper. Phần thuần (không DOM, không env, không đọc giờ bên trong) có test *.test.ts
types/            Kiểu của nội dung (dùng chung content/, lib/, components/)
styles/           CSS viết tay (token, phần không tiện viết bằng utility), import theo thứ tự trong globals.css
e2e/              Test Playwright
```

Phân tầng chỉ một chiều: `app → components/<khu> → components/ui`; mọi tầng được import `lib/`, `types/`, `content/`. Tầng dưới không import tầng trên.

### TypeScript

- `strict`, cấm `any` (dùng `unknown` rồi thu hẹp bằng Zod hoặc type guard). Không ép kiểu bằng `as` hay `!` để cho qua lỗi.
- Giá trị cố định dùng union literal hoặc `as const`. Nội dung trong `content/` khai báo kiểu từ `types/`.
- Dữ liệu từ API backend là `unknown` cho tới khi kiểm ở biên (Zod), không tin kiểu trả về.

### Giao diện (chi tiết ở `docs/stack/quy-chuan-frontend.md`)

- Server Component là mặc định. `"use client"` chỉ đặt ở lá, khi cần state, sự kiện hoặc API trình duyệt.
- **Chữ hiển thị nằm trong `content/`**, không viết thẳng trong JSX, `alt`, `aria-label`, `placeholder`. File client chỉ import đúng nhóm chữ mình dùng.
- Ảnh qua `next/image` (có `sizes`, ảnh LCP tải ưu tiên). Host ảnh ngoài khai báo trong `images.remotePatterns`.
- Chuyển động tôn trọng `prefers-reduced-motion`: chỉ `transform` và `opacity`, người chọn giảm chuyển động vẫn đọc được trọn trang. Thư viện chuyển động (nếu có) chạy ở client lá, dọn sạch khi unmount.
- Chỉ dùng token màu của bộ nhận diện, không mã hex hay màu mặc định của Tailwind.
- Giao diện phụ thuộc giờ (đang mở cửa, ngày hôm nay) render sau khi mount, để HTML prerender khớp lần render đầu ở trình duyệt.
- Mọi màn hình có đủ trạng thái: đang tải, trống, lỗi, có dữ liệu.

### SEO (chi tiết ở `docs/stack/quy-chuan-seo.md`)

- Mỗi trang công khai có `title`, `description`, `canonical`, đúng một `h1` qua Metadata API (`generateMetadata`).
- URL tuyệt đối (canonical, Open Graph, JSON-LD, sitemap) dựng từ **một** hằng `SITE_URL` đọc `NEXT_PUBLIC_SITE_URL` (đặt `metadataBase`). Không ghi cứng tên miền rải rác.
- JSON-LD xuất qua một component duy nhất có escape `<`.

### Secret

- Biến `NEXT_PUBLIC_*` được **nhúng vào JS gửi xuống trình duyệt**: là công khai. **Không bao giờ** đặt secret (khóa API, token) ở đó.
- Secret chỉ đọc ở server (`process.env.X` trong Server Component, route handler, server action), lưu ở `.env.local` (local) hoặc biến môi trường của nơi deploy. **Không bao giờ** trong code hay commit; `.env.example` chỉ chứa giá trị giả.

## Không được làm

- Không thêm dependency mới khi chưa nói lý do. Kiểm tra package có đáng tin không trước khi thêm (công cụ sinh code từng tự cài nhầm package lạ).
- Không tắt quy tắc lint hay dùng cú pháp bỏ qua lỗi kiểu để cho qua. Sửa đúng gốc lỗi.
- Không sửa migration đã chạy. Tạo migration mới.
- Không mở rộng phạm vi ngoài yêu cầu. Ưu tiên giải pháp đơn giản nhất (YAGNI).
- Không commit thẳng lên `main` hay `staging`, không tự gộp PR. Mọi thay đổi đi qua nhánh riêng (`node scripts/git-flow.mjs start`) và PR (xem `docs/11`).

## Khi gặp lỗi

- Trước khi sửa: tra `docs/09-loi-thuong-gap.md` xem lỗi đã từng gặp chưa.
- Gặp lỗi mới (mất trên 10 phút, hoặc có thể tái diễn): **thêm một mục vào `docs/09`** (triệu chứng → nguyên nhân → cách sửa → cách phòng tránh), và ưu tiên thêm quy tắc lint, test hoặc hook để chặn tự động.
- Không dùng shell (`sed`, heredoc, `node -e`, `echo >`) để ghi file có chữ tiếng Việt có dấu hoặc có dấu `\`. Dùng công cụ Edit/Write (xem `docs/09` W1).

## Định nghĩa "xong"

1. `commands.check` (trong `stack.json`) xanh.
2. Đã chạy thử luồng bị ảnh hưởng.
3. Logic nghiệp vụ mới có test. Bug đã sửa có test chống tái phát.
4. Đã xem lại checklist bảo mật (`docs/06` mục 8).
5. Cập nhật `docs/` nếu hành vi hoặc quyết định kiến trúc thay đổi.
6. Đã cập nhật trạng thái yêu cầu trong `docs/10-nhat-ky-yeu-cau.md`. Có sửa giao diện thì `commands.e2e` xanh (nếu dự án có).
7. **Tự hoàn tất, không chờ người dùng bảo**: commit → `node scripts/git-flow.mjs ship` (mở/cập nhật PR vào `staging`) → theo dõi CI → rà soát thiếu sót của dự án và đề xuất cải tiến (`docs/11` mục 5).

## Ghi chú riêng của dự án (có từ trước khi áp quy chuẩn)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
