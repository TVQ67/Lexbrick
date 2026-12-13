// tên các thứ trong tuần, bắt đầu từ Chủ nhật (khớp với getUTCDay)
const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

// vietnamToday: ngày hiện tại theo giờ Việt Nam (UTC+7), vì máy chủ Vercel chạy giờ UTC
export function vietnamToday() {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000); // cộng 7 tiếng rồi đọc bằng các hàm UTC
  return {
    day: now.getUTCDate(), // ngày trong tháng
    month: now.getUTCMonth() + 1, // tháng (getUTCMonth bắt đầu từ 0 nên cộng 1)
    year: now.getUTCFullYear(), // năm
    weekday: WEEKDAYS[now.getUTCDay()], // tên thứ trong tuần
  };
}
