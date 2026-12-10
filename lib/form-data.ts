/**
 * Chữ của một ô trong form, đã bỏ khoảng trắng hai đầu. FormData.get trả `File` với ô chọn file và `null` khi
 * không có ô đó; `String(file)` ra "[object File]", nên mọi giá trị không phải chuỗi đều thành "".
 */
export function formText(data: FormData, field: string): string {
  const value = data.get(field);
  return typeof value === 'string' ? value.trim() : '';
}
