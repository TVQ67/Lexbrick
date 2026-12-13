// parseQuery: đổi tham số ?query= thành chuỗi tìm kiếm của bảng (bỏ khoảng trắng hai đầu, tối đa 100 ký tự)
export function parseQuery(value: string | string[] | undefined): string {
  const text = Array.isArray(value) ? value[0] : value; // lấy phần tử đầu nếu là mảng
  return (text ?? "").trim().slice(0, 100); // rỗng nếu không có, cắt còn 100 ký tự
}

// safeRedirectPath: chỉ cho phép chuyển hướng tới đường dẫn trong chính website, tránh bị lừa sang trang ngoài
export function safeRedirectPath(value: unknown): string {
  const path = typeof value === "string" ? value : ""; // chỉ nhận chuỗi
  if (!path.startsWith("/")) return "/"; // phải bắt đầu bằng một dấu /
  if (path.startsWith("//") || path.startsWith("/\\")) return "/"; // // và /\ có thể trỏ sang tên miền khác
  return path; // đường dẫn hợp lệ
}
