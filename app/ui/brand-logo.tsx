// clsx: ghép tên class
import clsx from "clsx";

// BrandLogo: biểu tượng viên gạch + chữ Lexbrick; textClassName cho phép ẩn chữ trên màn hình nhỏ
export function BrandLogo({ className, textClassName }: { className?: string; textClassName?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2", className)}>
      {/* biểu tượng vẽ bằng SVG, aria-hidden vì chữ bên cạnh đã đủ nghĩa */}
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        {/* nền vuông bo góc màu cyan */}
        <rect x="1" y="1" width="30" height="30" rx="7" fill="#7BC8D9" stroke="#18181B" strokeWidth="2" />
        {/* hình viên gạch xếp chữ L */}
        <path d="M10 7h6v11h7v7H10z" fill="#EDF6F8" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
        {/* hai chấm tròn trên viên gạch */}
        <circle cx="13" cy="11" r="1.5" fill="#18181B" />
        <circle cx="20" cy="21.5" r="1.5" fill="#18181B" />
      </svg>
      {/* tên website */}
      <span className={clsx("text-xl font-heading", textClassName)}>Lexbrick</span>
    </span>
  );
}
