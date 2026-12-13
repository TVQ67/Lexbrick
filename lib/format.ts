// Các bộ định dạng số, ngày và giờ theo giờ Việt Nam, dùng chung cho nhiều trang
const timeZone = "Asia/Ho_Chi_Minh";

export const formatNumber = new Intl.NumberFormat("vi-VN");
export const formatDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeZone });
export const formatLongDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone });
export const formatDateTime = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone });
