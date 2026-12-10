/**
 * Copy text and report whether it actually worked, so the UI only says "copied" when it is true.
 * Uses the Clipboard API, falling back to a hidden textarea for plain-http pages and older WebViews.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    // Kiểu DOM coi navigator.clipboard luôn có, nhưng trang http và WebView cũ không có: kiểm bằng `in`.
    if ('clipboard' in navigator) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permission denied or not focused: try the fallback below.
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
