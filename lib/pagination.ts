// parsePage: đổi tham số ?page= thành số trang hợp lệ (mặc định là 1)
export function parsePage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value); // lấy phần tử đầu nếu là mảng rồi đổi sang số
  return Number.isInteger(page) && page > 0 ? page : 1; // chỉ nhận số nguyên dương
}

// generatePagination: tạo dãy số trang cần hiện, "..." là chỗ bị rút gọn (lấy từ khóa học Next.js)
export function generatePagination(currentPage: number, totalPages: number): (number | string)[] {
  // từ 7 trang trở xuống thì hiện hết
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  // đang ở 3 trang đầu: hiện 3 trang đầu, dấu ..., 2 trang cuối
  if (currentPage <= 3) return [1, 2, 3, "...", totalPages - 1, totalPages];
  // đang ở 3 trang cuối: hiện 2 trang đầu, dấu ..., 3 trang cuối
  if (currentPage >= totalPages - 2) return [1, 2, "...", totalPages - 2, totalPages - 1, totalPages];
  // đang ở giữa: hiện trang đầu, ..., trang trước, trang này, trang sau, ..., trang cuối
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}
