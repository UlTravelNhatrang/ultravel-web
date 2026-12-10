import { useCallback, useSyncExternalStore } from "react";

// Đánh dấu "đã lưu" giữ trong trình duyệt này (localStorage), dùng chung cho thẻ, bài viết và trang địa điểm.
// useSyncExternalStore thay cho đọc storage trong useEffect: server luôn trả "chưa lưu" nên HTML khớp lần hydrate,
// và mọi nút lưu của cùng một mục (kể cả ở tab khác) tự đồng bộ.

const savedKey = (id: string) => `ultravel:saved:${id}`;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readSaved(id: string): boolean {
  try {
    return localStorage.getItem(savedKey(id)) === "1";
  } catch {
    // Chế độ riêng tư hoặc trình duyệt chặn storage: coi như chưa lưu.
    return false;
  }
}

function toggleSaved(id: string) {
  try {
    if (readSaved(id)) localStorage.removeItem(savedKey(id));
    else localStorage.setItem(savedKey(id), "1");
  } catch {
    return;
  }
  listeners.forEach((listener) => {
    listener();
  });
}

const notSavedOnServer = () => false;

export function useSaved(id: string) {
  const saved = useSyncExternalStore(subscribe, () => readSaved(id), notSavedOnServer);
  const toggle = useCallback(() => {
    toggleSaved(id);
  }, [id]);
  return { saved, toggle };
}
