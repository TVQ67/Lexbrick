# AGENTS.md – Quy tắc cho trợ lý lập trình (Lexbrick)

Dự án: Next.js App Router (TypeScript) + Neon PostgreSQL + từ điển SQLite đóng gói sẵn (chỉ đọc).
Mục tiêu: mã nguồn tối giản, dễ bảo vệ trước hội đồng, bám theo `nextjs.org/learn/dashboard-app`.

## Next.js 16+ / React 19.3+ / Tailwind v4.3+

- Luôn `await params`, `await searchParams` và `await cookies()` (không truy cập đồng bộ).
- Node.js 22+ (`better-sqlite3` 13). Giữ `.npmrc` với `package-lock=false`: có tệp khóa thì npm cố biên dịch lại `better-sqlite3`.
- Dùng phiên bản mới tương thích: `next@^16.5.0`, `react@^19.3.1`, `react-dom@^19.3.1`,
  `tailwindcss@^4.3.5`, `@tailwindcss/postcss@^4.3.5`, `postgres@^4.2.0`, `better-sqlite3@latest`,
  `better-auth@^1.7.30`, `kysely@^0.29.9`, `kysely-postgres-js@^5.1.0`, `zod@^4.6.7`, `use-debounce@^10.1.1`,
  `clsx@^2.1.1`, `@heroicons/react@^2.2.0`, `papaparse` (xuất CSV), `damerau-levenshtein` (gợi ý khi gõ sai), `resend` (email quên mật khẩu), `sonner@^2.0.8`, `typescript@^5.9.3`.
- KHÔNG thêm `@radix-ui/*`, `tailwind-merge`, `cva`, `lucide-react`, `jose`, `bcryptjs`.
- `proxy.ts` (tên mới của middleware ở Next 16) chỉ kiểm tra cookie; kiểm tra thật bằng `requireUser()` / `requireAdmin()` (`app/lib/session.ts`) trong trang và Server Action.
- Trang đọc DB hoặc cookie phải có `export const dynamic = "force-dynamic"`.

## Cấu trúc cố định (không thêm tệp ngoài danh sách)

- `app/lib/`: `db.ts`, `definitions.ts`, `utils.ts`, `session.ts`, `data.ts`, `actions.ts`. Gốc dự án: `auth.ts` (Better Auth), `proxy.ts`.
- `app/ui/`: `fonts.ts`, `skeletons.tsx`, `brand-logo.tsx`, `nav-links.tsx`, `sidenav.tsx`, `topbar.tsx`, `footer.tsx`, `search.tsx`,
  `word-view.tsx`, `login-form.tsx`, `register-form.tsx`, `forgot-password-form.tsx`, `reset-password-form.tsx`, `word-form.tsx`,
  `table-search.tsx`, `pagination.tsx`, `breadcrumbs.tsx`, `saved-list.tsx`, `history-table.tsx`, `users-table.tsx`, `reports-table.tsx`,
  `report-status.tsx`, `admin-dashboard.tsx`. `app/lib/` có thêm `email.ts`.
- `components/ui/` đúng 2 tệp: `neobrutalism.tsx`, `confirm-action.tsx`.
- Không có `src/`, `public/`, `middleware.ts`. Favicon là `app/icon.svg`. `app/search/page.tsx` là trang tìm Việt → Anh.
- `auth.ts`, `session.ts`, `db.ts`, `data.ts`, `actions.ts` chỉ chạy trên máy chủ: không import vào Client Component (`utils.ts` và `definitions.ts` thì được).

## Cơ sở dữ liệu

- Neon PostgreSQL: lược đồ (16 bảng, 4 bảng của Better Auth) và dữ liệu mẫu nằm trong `app/seed/route.ts` (`/seed?secret=`); không có `seed.sql`.
- Từ điển `dictionary_en_vi.db` mở bằng `better-sqlite3` ở chế độ `readonly`, qua `getDictionary()` trong `db.ts`.
- `VISIBLE`: `created_by IS NULL OR created_by = $uid OR created_by IN (<admin>)`, admin là `"user".role = 'admin'` (xem `data.ts`).
- `findOrImportWord` bọc `React.cache()`: tra Neon trước, thiếu thì nhập từ SQLite (`ON CONFLICT DO NOTHING`).
- Ghi `search_history` CHỈ trong thân `WordPage`, khi có `?from=search` (không ghi trong `generateMetadata`).
  Mọi liên kết có `?from=search` phải có `prefetch={false}`.
- Chỉ ô tìm kiếm, trang lịch sử và "Từ liên quan" dùng `?from=search`; Từ của ngày, Đã lưu, Hồ sơ thì không.
- Truy vấn đếm phải ép kiểu `COUNT(*)::int` (thư viện `postgres` trả bigint dưới dạng chuỗi).
- `dictionary_en_vi.db` chỉ được đóng gói vào 4 route: `/`, `/word/[headword]`, `/api/suggest`, `/search`
  (xem chú thích trong `next.config.ts`; `/` khai báo bằng `DICTIONARY_FILE` trong `app/page.tsx`).

## Giao diện

- Muted Cyan neobrutalism: viền `2px`, bo góc `10px`, bóng `2px 2px 0 0`, nền lưới 56px; token trong `app/globals.css`.
- Không có tailwind-merge nên không ghi đè lớp nền bằng `className`: dùng prop `tone` / `variant`.
- Giao diện tiếng Việt (`lang="vi"`), `Space Grotesk` + `Space Mono`, không hoạt ảnh.
- Xác nhận xóa bằng `ConfirmAction`, thông báo bằng `toast` (Sonner).

## Quy ước viết mã

- Kiểm tra dữ liệu bằng `zod`; Server Action trả `State` (`errors` theo ô / `message` / `success` / `values`) và dùng với `useActionState`.
- Xuất tệp hoàn chỉnh, chạy được; không để chú thích `// ...` thay cho mã.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
