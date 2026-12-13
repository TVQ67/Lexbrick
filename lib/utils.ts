import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// cn: ghép tên class và loại bỏ class Tailwind bị trùng (hàm chuẩn của shadcn/ui)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
