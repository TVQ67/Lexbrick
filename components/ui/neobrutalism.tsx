// ComponentProps: lấy lại kiểu thuộc tính của thẻ HTML thường; ReactNode: kiểu của nội dung bên trong
import type { ComponentProps, ReactNode } from "react";
// clsx: ghép nhiều tên class, bỏ qua giá trị false/null (giống khóa học)
import clsx from "clsx";

// cn: giữ lại tên cũ để các trang đã viết không phải sửa; thực chất là clsx
export const cn = clsx;

/* ---------- Button ---------- */

// kiểu màu của nút
export type ButtonVariant = "default" | "neutral" | "danger" | "dark";
// kiểu kích thước của nút
export type ButtonSize = "default" | "sm" | "icon";

// class chung của mọi nút: viền dày, bóng đổ, nhích xuống khi rê chuột, viền nổi khi dùng bàn phím
const buttonBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-base border-2 border-border text-sm font-heading shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

// class màu theo từng kiểu nút
const buttonVariants: Record<ButtonVariant, string> = {
  default: "bg-main text-main-foreground focus-visible:bg-cyan-deep", // nút chính màu cyan
  neutral: "bg-secondary-background text-foreground focus-visible:bg-cyan-mid", // nút phụ nền trắng
  danger: "bg-status-danger text-foreground focus-visible:brightness-90", // nút nguy hiểm (xóa)
  dark: "bg-foreground text-secondary-background focus-visible:bg-cyan-deep focus-visible:text-foreground",
};

// class kích thước theo từng cỡ nút
const buttonSizes: Record<ButtonSize, string> = {
  default: "h-10 px-4 py-2", // cỡ thường
  sm: "h-9 px-3", // cỡ nhỏ
  icon: "size-10", // nút vuông chỉ có biểu tượng
};

// buttonClass: tạo class cho <Link> cần trông giống nút, ví dụ <Link className={buttonClass({ variant: "neutral" })} />
export function buttonClass({
  variant = "default", // mặc định là nút chính
  size = "default", // mặc định là cỡ thường
  className, // class thêm từ bên ngoài
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  // ghép class chung, màu, kích thước và class thêm
  return clsx(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

// Button: thẻ <button> có kiểu neobrutalism
export function Button({
  variant, // kiểu màu
  size, // kích thước
  className, // class thêm
  ...props // các thuộc tính còn lại của <button> (onClick, disabled, ...)
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={buttonClass({ variant, size, className })} {...props} />;
}

/* ---------- Card ---------- */

// kiểu màu nền của thẻ
export type CardTone = "white" | "soft" | "mid" | "main" | "dark";

// class nền theo từng kiểu
const cardTones: Record<CardTone, string> = {
  white: "bg-secondary-background", // nền trắng
  soft: "bg-cyan-soft", // cyan nhạt
  mid: "bg-cyan-mid", // cyan vừa
  main: "bg-main", // cyan đậm
  dark: "bg-foreground text-secondary-background", // nền tối tương phản cao
};

// Card: khung có viền dày và bóng đổ
export function Card({
  tone = "white", // mặc định nền trắng
  className, // class thêm
  ...props // các thuộc tính còn lại của <div>
}: ComponentProps<"div"> & { tone?: CardTone }) {
  return <div className={clsx("rounded-base border-2 border-border shadow-shadow", cardTones[tone], className)} {...props} />;
}

// CardHeader: phần đầu của thẻ, có đường kẻ phía dưới
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={clsx("flex flex-col gap-1.5 border-b-2 border-border p-5", className)} {...props} />;
}

// CardTitle: tiêu đề của thẻ
export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={clsx("text-lg font-heading", className)} {...props} />;
}

// CardContent: phần thân của thẻ
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={clsx("p-5", className)} {...props} />;
}

/* ---------- Input, Textarea, Select ---------- */

// class chung của ô nhập, ô nhập nhiều dòng và ô chọn
const fieldClass =
  "w-full rounded-base border-2 border-border bg-secondary-background px-3 py-2 text-sm font-base text-foreground placeholder:text-foreground/50 focus-visible:bg-cyan-soft focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

// Input: ô nhập một dòng
export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={clsx(fieldClass, "h-10", className)} {...props} />;
}

// Textarea: ô nhập nhiều dòng
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={clsx(fieldClass, "min-h-24", className)} {...props} />;
}

// Select: ô chọn từ danh sách
export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={clsx(fieldClass, "h-10", className)} {...props} />;
}

/* ---------- Badge ---------- */

// kiểu màu của nhãn nhỏ
export type BadgeTone = "default" | "soft" | "white" | "ok" | "danger" | "dark";

// class màu theo từng kiểu nhãn
const badgeTones: Record<BadgeTone, string> = {
  default: "bg-main text-main-foreground", // cyan đậm
  soft: "bg-cyan-soft text-foreground", // cyan nhạt
  white: "bg-secondary-background text-foreground", // trắng
  ok: "bg-status-ok text-foreground", // xanh (thành công)
  danger: "bg-status-danger text-foreground", // đỏ (lỗi)
  dark: "bg-foreground text-secondary-background",
};

// Badge: nhãn nhỏ có viền
export function Badge({
  tone = "default", // mặc định cyan đậm
  className, // class thêm
  ...props // các thuộc tính còn lại của <span>
}: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-base border-2 border-border px-2.5 py-0.5 text-xs font-heading",
        badgeTones[tone],
        className,
      )}
      {...props}
    />
  );
}

/* ---------- Table ---------- */

// Table: bảng nằm trong khung cuộn ngang để không vỡ trên điện thoại
export function Table({ className, children, ...props }: ComponentProps<"table">) {
  return (
    // khung ngoài có viền, bóng đổ và cuộn ngang
    <div className="w-full overflow-x-auto rounded-base border-2 border-border bg-secondary-background shadow-shadow">
      <table className={clsx("w-full caption-bottom text-sm", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

// TableHead: phần đầu bảng nền cyan
export function TableHead({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={clsx("border-b-2 border-border bg-main text-main-foreground", className)} {...props} />;
}

// TableBody: phần thân bảng
export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody className={className} {...props} />;
}

// TableRow: một dòng của bảng, đổi nền khi rê chuột
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={clsx("border-b-2 border-border last:border-b-0 hover:bg-cyan-soft", className)} {...props} />;
}

// TableHeaderCell: ô tiêu đề cột
export function TableHeaderCell({ className, ...props }: ComponentProps<"th">) {
  return <th className={clsx("px-4 py-3 text-left align-middle font-heading", className)} {...props} />;
}

// TableCell: ô dữ liệu
export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td className={clsx("px-4 py-3 align-middle", className)} {...props} />;
}

/* ---------- Field, Notice ---------- */

// Field: nhãn + ô nhập + gợi ý + lỗi của ô đó
// errors có id là `${htmlFor}-error`; ô nhập đặt aria-describedby trỏ tới id này để trình đọc màn hình đọc lỗi (như khóa học)
export function Field({
  label, // chữ của nhãn
  htmlFor, // id của ô nhập mà nhãn gắn vào
  hint, // dòng gợi ý nhỏ bên dưới
  errors, // các lỗi của ô này (từ State.errors)
  className, // class thêm
  children, // ô nhập đặt bên trong
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  errors?: string[];
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      {/* nhãn gắn với ô nhập qua htmlFor */}
      <label htmlFor={htmlFor} className="text-sm font-heading">
        {label}
      </label>
      {/* ô nhập do nơi gọi truyền vào */}
      {children}
      {/* gợi ý nhỏ, chỉ hiện khi có */}
      {hint && <p className="text-xs text-foreground/70">{hint}</p>}
      {/* vùng lỗi: aria-live để trình đọc màn hình báo khi lỗi xuất hiện */}
      <div id={`${htmlFor}-error`} aria-live="polite" aria-atomic="true">
        {errors?.map((error) => (
          <p className="text-sm font-heading text-foreground" key={error}>
            {error}
          </p>
        ))}
      </div>
    </div>
  );
}

// Notice: hộp thông báo lỗi hoặc thành công
export function Notice({
  tone, // "error" hoặc "success"
  className, // class thêm
  ...props // các thuộc tính còn lại của <div>
}: ComponentProps<"div"> & { tone: "error" | "success" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"} // lỗi dùng alert để được đọc ngay
      className={clsx(
        "rounded-base border-2 border-border p-3 text-sm font-base",
        tone === "error" ? "bg-status-danger" : "bg-status-ok", // đỏ cho lỗi, xanh cho thành công
        className,
      )}
      {...props}
    />
  );
}
