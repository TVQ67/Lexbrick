// cleanKeyword: làm sạch chuỗi người dùng gõ vào ô tìm kiếm (chỉ giữ chữ thường, số, khoảng trắng, ' và -)
export function cleanKeyword(q: unknown): string {
  return String(q ?? "") // đổi sang chuỗi, null hoặc undefined thành chuỗi rỗng
    .toLowerCase() // đổi sang chữ thường
    .replace(/[^a-z0-9 '-]/g, "") // bỏ mọi ký tự không nằm trong danh sách cho phép
    .replace(/\s+/g, " ") // gộp nhiều khoảng trắng thành một
    .trim() // bỏ khoảng trắng hai đầu
    .slice(0, 100) // giới hạn tối đa 100 ký tự
    .trim(); // bỏ khoảng trắng còn sót sau khi cắt
}

// hasVietnamese: chuỗi có chữ cái tiếng Việt (có dấu hoặc đ) thì coi là tìm nghĩa Việt -> Anh
export const hasVietnamese = (text: string) => /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
