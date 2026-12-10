# Nhật ký yêu cầu thay đổi

Ghi lại mọi yêu cầu thay đổi của chủ dự án: tính năng, giao diện, nghiệp vụ, thương hiệu, quy trình. Mục đích: biết **ai muốn gì, vì sao, đã làm chưa, nằm ở nhánh nào**, kể cả khi đổi AI agent hay mở chat mới.

## Quy tắc ghi (bắt buộc với AI agent)

1. Khi người dùng yêu cầu một thay đổi, **thêm một dòng vào đầu bảng** trước khi bắt tay làm, trạng thái `đang làm`.
2. Làm xong thì sửa trạng thái thành `xong`, điền nhánh (nếu có) và kết quả chính. Bỏ dở hoặc người dùng đổi ý thì ghi `hủy` hoặc `hoãn`, kèm lý do.
3. Cột "Yêu cầu" giữ gần với lời người dùng (tóm tắt ngắn). Cột "Quyết định / kết quả" ghi những gì đã chốt, kể cả câu trả lời của người dùng cho các câu hỏi làm rõ.
4. Không ghi câu hỏi đơn thuần hay việc vặt không đổi gì.
5. Mã yêu cầu `YC-<số>` tăng dần, bắt đầu từ `YC-001`. Dùng mã này trong tên nhánh và commit khi có thể (xem [11-quy-trinh-git.md](./11-quy-trinh-git.md)).

Trạng thái: `đang làm` · `xong` · `hoãn` · `hủy`.

## Bảng yêu cầu

| Mã     | Ngày       | Yêu cầu                                                                    | Quyết định / kết quả                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Nhánh                     | Trạng thái |
| ------ | ---------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ---------- |
| YC-001 | 2026-12-09 | Áp dụng bộ quy chuẩn (project-template, stack nextjs-npm) cho ultravel-web | Chốt: thêm nhánh `staging` (PR vào staging, phát hành staging → main); bật bảo vệ nhánh thật (repo public); đủ công cụ: Prettier (một commit format toàn bộ), ESLint `strictTypeChecked` và sửa hết lỗi, Vitest cho `lib/`, Playwright e2e trên bản build, CI; docs tiếng Việt, giữ README và comment tiếng Anh cũ, code mới theo quy chuẩn. Sửa kèm: JSON-LD ở `cam-nang` chưa escape `<` (XSS), `.gitignore` gõ sai làm `next-env.d.ts` bị commit. Kết quả: `npm run check` xanh (0 lỗi lint từ 219), e2e 3/3 trên bản build; nút "lưu" chuyển sang hook `useSaved` (không còn tắt quy tắc); `npm audit fix` (cross-spawn) | `chore/ap-dung-quy-chuan` | xong       |
