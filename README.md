# Lexbrick – Từ điển Anh–Việt (Next.js)

Từ điển Anh–Việt xây bằng **Next.js App Router (TypeScript)**, **Neon PostgreSQL** (dữ liệu người dùng) và
**SQLite đóng gói sẵn** (`data/dictionary_en_vi.db`, chỉ đọc). Giao diện [neobrutalism.dev](https://www.neobrutalism.dev) tông cyan, tiếng Việt.

**Tính năng:** tra từ Anh → Việt có gợi ý khi gõ và gợi ý khi gõ sai chính tả, tìm Việt → Anh (gõ tiếng Việt có dấu),
nghe phát âm, ảnh minh họa từ Wikipedia, Từ của ngày, đăng ký / đăng nhập, quên mật khẩu qua email, lưu từ và xuất CSV,
lịch sử tra cứu, thêm / sửa / xóa từ riêng (nhiều phiên âm, nhiều nghĩa), báo lỗi nghĩa, đổi mật khẩu, khu quản trị
(dashboard 7 ngày, người dùng, xử lý báo lỗi, sửa từ chung). Bảng nào cũng có tìm kiếm và phân trang theo địa chỉ (`?query=&page=`).

**Tài khoản mẫu (sau khi gọi `/seed`):** `admin@lexbrick.local` / `admin123` và `student@lexbrick.local` / `student123`.

> **Đổi hai mật khẩu này ngay sau khi triển khai công khai** (trang _Hồ sơ → Đổi mật khẩu_): chúng nằm trong mã nguồn.

## Cấu trúc thư mục

```
lexbrick/
├─ app/                          chỉ chứa route: page, layout, loading, error, route handler
│  ├─ page.tsx                   trang chủ + Từ của ngày
│  ├─ word/[headword]/           chi tiết từ (ghi lịch sử khi ?from=search)
│  ├─ words/new, words/[id]/edit thêm / sửa từ của bạn
│  ├─ saved, history, profile    từ đã lưu, lịch sử, hồ sơ
│  ├─ login, register, ...       đăng nhập, đăng ký, quên / đặt lại mật khẩu
│  ├─ admin, admin/users, admin/reports   dashboard, quản lý người dùng, báo lỗi
│  ├─ api/suggest, api/auth      gợi ý từ khi gõ; Better Auth
│  └─ seed/route.ts              /seed: tạo bảng + dữ liệu mẫu cho Neon (cần SEED_SECRET)
├─ components/
│  ├─ ui/                        thành phần chép nguyên từ neobrutalism.dev (button, card, sidebar, ...)
│  ├─ layout/                    thanh bên, thanh trên điện thoại, chân trang, logo
│  ├─ words/  auth/  saved/  history/  profile/  reports/  admin/   thành phần riêng của từng tính năng
│  ├─ shared/                    bảng tìm kiếm, phân trang, hộp thoại xác nhận dùng chung
│  └─ skeletons/                 khung chờ khi đang tải
├─ lib/
│  ├─ db/                        postgres.ts (Neon), dictionary.ts (SQLite), schema.ts, sample-data.ts
│  ├─ data/                      câu truy vấn SQL, mỗi tệp một nhóm (words, saved, history, users, reports, admin, ...)
│  ├─ actions/                   Server Action, mỗi tệp một nhóm (auth, words, saved, history, reports, admin)
│  ├─ auth.ts  session.ts  email.ts       Better Auth, người dùng hiện tại, gửi email
│  └─ definitions.ts  utils.ts  forms.ts  format.ts  ...   kiểu dữ liệu và hàm nhỏ dùng chung
├─ hooks/use-mobile.ts           hook của thanh bên (chép từ neobrutalism.dev)
├─ data/dictionary_en_vi.db      từ điển SQLite (tải ở Bước 1, ~45 MB)
├─ types/                        khai báo kiểu cho thư viện không có sẵn kiểu
├─ proxy.ts                      chặn trang cần đăng nhập
├─ next.config.ts                đóng gói .db vào đúng 4 route (`/`, `/word`, `/api/suggest`, `/search`)
├─ components.json               cấu hình shadcn/ui để thêm thành phần: `npx shadcn@latest add https://neobrutalism.dev/r/<tên>.json`
└─ eslint.config.mjs  .prettierrc.json  .env.example  .npmrc
```

**Lệnh thường dùng:** `npm run dev` (chạy thử), `npm run lint` (ESLint), `npm run typecheck` (kiểm tra kiểu), `npm run format` (Prettier),
`npm run build` (bản triển khai). Hai thư mục `components/ui` và `hooks/use-mobile.ts` là mã chép nguyên từ neobrutalism.dev nên được
loại khỏi ESLint và Prettier để còn đối chiếu với bản gốc.

## Yêu cầu

- **Node.js 22 trở lên** (bản LTS mới nhất; `better-sqlite3` 13 yêu cầu Node 22) và npm.
- Tài khoản **GitHub** và **Vercel** (gói Hobby là đủ).
- Tùy chọn: `git`, `sqlite3` (để kiểm tra tệp từ điển), Vercel CLI.

---

## Bước 1. Tải `dictionary_en_vi.db`

Tệp nằm ngay thư mục gốc của kho `skypediacode/english-vietnamese-dictionary` (~45 MB, ~106 nghìn từ tiếng Anh).
Đặt nó vào thư mục **`data/`** (cùng cấp với `package.json`) và giữ nguyên tên `dictionary_en_vi.db`.

**Linux / macOS / Git Bash:**

```bash
curl -L -o data/dictionary_en_vi.db https://github.com/skypediacode/english-vietnamese-dictionary/raw/main/dictionary_en_vi.db
```

**Windows PowerShell:**

```powershell
Invoke-WebRequest -Uri "https://github.com/skypediacode/english-vietnamese-dictionary/raw/main/dictionary_en_vi.db" -OutFile "data/dictionary_en_vi.db"
```

**Hoặc bằng trình duyệt:** mở trang kho trên GitHub, bấm vào `dictionary_en_vi.db`, chọn _Download raw file_.

**Kiểm tra (không bắt buộc):**

```bash
ls -l data/dictionary_en_vi.db                      # khoảng 45 MB; nếu chỉ vài KB là bạn đã tải nhầm trang HTML
sqlite3 data/dictionary_en_vi.db ".tables"          # definitions  pronunciations  word_definitions  words
sqlite3 data/dictionary_en_vi.db "SELECT COUNT(*) FROM words WHERE lang_code = 'en';"
```

> **Giấy phép:** dữ liệu theo **CC BY-SA 4.0** (Skypedia, dựa trên MinhQND Dictionary, Wiktionary…).
> Chân trang của Lexbrick đã ghi nguồn; hãy giữ phần ghi nguồn này khi công bố sản phẩm.

---

## Bước 2. Tạo Neon PostgreSQL trong Vercel Storage (bảng và dữ liệu mẫu tạo ở Bước 3 bằng `/seed`)

Vercel không còn có Postgres riêng; thay vào đó bạn tạo cơ sở dữ liệu **Neon** qua _Marketplace_ và Vercel tự đưa
thông tin kết nối vào dự án dưới dạng biến môi trường. Tên nút trên giao diện có thể thay đổi đôi chút theo thời gian.

1. Đăng nhập [vercel.com](https://vercel.com) → tab **Storage** → **Create Database** → chọn **Neon** (Postgres).
2. Đặt tên (ví dụ `lexbrick-db`), chọn **region gần Việt Nam** (ví dụ Singapore), chọn gói **Free** rồi tạo.
3. Yêu cầu PostgreSQL 15 trở lên (Neon mặc định đạt yêu cầu vì lược đồ dùng `UNIQUE NULLS NOT DISTINCT`).
4. Lấy chuỗi kết nối: ở trang cơ sở dữ liệu, mục **.env.local** (hoặc **Connect**) có dòng
   `POSTGRES_URL=...`. Hãy dùng chuỗi **pooled** (tên máy chủ có `-pooler`) và giữ `?sslmode=require`.

---

## Bước 3. Chạy thử trên máy

```bash
npm install
cp .env.example .env.local        # Windows: copy .env.example .env.local
```

Mở `.env.local` và điền:

```
POSTGRES_URL=<chuỗi kết nối ở Bước 2.4>
AUTH_SECRET=<chuỗi ngẫu nhiên>
BETTER_AUTH_URL=http://localhost:3000
SEED_SECRET=<mật khẩu bí mật tự đặt, dùng một lần cho /seed>
# không bắt buộc: gửi email quên mật khẩu qua Resend. Không có thì liên kết đặt lại mật khẩu được in ra cửa sổ terminal
RESEND_API_KEY=
EMAIL_FROM=Lexbrick <onboarding@resend.dev>
```

Tạo `AUTH_SECRET`:

```bash
openssl rand -base64 32
# hoặc, nếu không có openssl:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Chạy:

```bash
npm run dev          # http://localhost:3000
```

Tạo bảng và dữ liệu mẫu (chỉ một lần): mở `http://localhost:3000/seed?secret=<SEED_SECRET>`; thấy thông báo
"Đã tạo dữ liệu mẫu" là xong (có thể gọi lại, dữ liệu không bị nhân đôi). **Xóa biến `SEED_SECRET` sau khi seed xong.**

Thử nhanh: tra `run`, `water`; đăng nhập `student@lexbrick.local` / `student123`; vào `/saved`, `/history`, `/profile`;
đăng nhập `admin@lexbrick.local` / `admin123` rồi mở `/admin`. Từ chưa có trong Neon (ví dụ `run`) được nhập từ
`dictionary_en_vi.db` ở lần tra đầu tiên.

Kiểm tra bản build như khi triển khai (cần Internet để tải Google Fonts):

```bash
npm run build && npm run start
```

---

## Bước 4. Triển khai lên Vercel (gói Hobby)

1. **Đưa mã lên GitHub** (nhớ có `data/dictionary_en_vi.db`; tệp ~45 MB, dưới giới hạn 100 MB của GitHub).
   Tệp `.env.local` đã nằm trong `.gitignore`, **không** được commit.

   ```bash
   git init
   git add .
   git commit -m "Lexbrick: Next.js + Neon"
   git branch -M main
   git remote add origin https://github.com/<tài-khoản>/lexbrick.git
   git push -u origin main
   ```

2. Trên Vercel: **Add New → Project** → chọn kho `lexbrick` → **Import**. Vercel nhận ra Next.js; giữ nguyên
   các thiết lập mặc định (chưa bấm Deploy vội).
3. **Nối cơ sở dữ liệu:** vào tab **Storage** của dự án (hoặc trang cơ sở dữ liệu ở Bước 2) → **Connect Project**
   → chọn dự án `lexbrick`. Vercel sẽ thêm các biến như `POSTGRES_URL` vào **Settings → Environment Variables**.
   Hãy mở trang đó và **xác nhận có `POSTGRES_URL`**. Nếu không có, tự thêm với giá trị chuỗi kết nối ở Bước 2.4.
4. **Thêm biến môi trường:** _Settings → Environment Variables → Add_ (chọn cả Production, Preview, Development):
   `AUTH_SECRET` (chuỗi ngẫu nhiên tạo ở Bước 3, không dùng lại chuỗi của người khác), `BETTER_AUTH_URL` (địa chỉ
   website trên Vercel, ví dụ `https://lexbrick.vercel.app`) và `SEED_SECRET`. Sau khi deploy, mở
   `https://<tên-miền>/seed?secret=<SEED_SECRET>` một lần rồi **xóa biến `SEED_SECRET`** và Redeploy.
5. Bấm **Deploy** (hoặc **Redeploy** nếu đã deploy trước khi thêm biến). Vercel build bằng `npm run build`.
6. _(Khuyến nghị)_ Đặt **Function Region** gần Neon (ví dụ Singapore `sin1`) tại _Settings → Functions_
   để truy vấn nhanh hơn.

### Kiểm tra sau khi triển khai

- Mở trang chủ: thấy ô tìm kiếm và thẻ **Từ của ngày**.
- Tra `book`, rồi tra một từ lạ như `run`; từ mới phải hiện đầy đủ nghĩa và ví dụ.
- Đăng nhập `admin@lexbrick.local` / `admin123` → **đổi mật khẩu** → mở `/admin` xem biểu đồ 7 ngày.
- Gõ từ không tồn tại (ví dụ `zzzqqxx`): hiện thông báo không tìm thấy; trang _Lịch sử_ ghi 1 dòng "Không tìm thấy".

### Ghi chú về gói Hobby

- Gói Hobby dành cho dự án **cá nhân, phi thương mại**.
- Tệp `dictionary_en_vi.db` được đóng gói vào đúng 4 route (`/`, `/word/[headword]`, `/api/suggest`, `/search`) nhờ
  `outputFileTracingIncludes` trong `next.config.ts` (riêng `/` khai báo trong `app/page.tsx`);
  `better-sqlite3` được khai báo trong `serverExternalPackages`.
- Neon gói Free tự "ngủ" khi không dùng, nên lần mở đầu tiên có thể chậm vài giây.

---

## Xử lý lỗi thường gặp

| Triệu chứng                                                  | Nguyên nhân và cách sửa                                                                                                                                                                         |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SqliteError: unable to open database file`                  | Thiếu `data/dictionary_en_vi.db`, hoặc tên sai. Làm lại Bước 1 rồi commit / deploy lại.                                                                                                         |
| `relation "words" does not exist`                            | Chưa gọi `/seed` (Bước 3), hoặc chạy trên nhầm cơ sở dữ liệu.                                                                                                                                   |
| `Thiếu biến môi trường AUTH_SECRET`                          | Chưa đặt `AUTH_SECRET` trong `.env.local` (máy) hoặc Environment Variables (Vercel).                                                                                                            |
| Lỗi kết nối: `connection refused` / `SSL`                    | `POSTGRES_URL` sai hoặc thiếu `?sslmode=require`. Sao chép lại từ Neon.                                                                                                                         |
| `Could not locate the bindings file` / `ERR_DLOPEN_FAILED`   | `better-sqlite3` được cài bằng Node khác phiên bản. Xóa `node_modules`, dùng Node 22+ rồi `npm install` lại.                                                                                    |
| Build lỗi khi tải Google Fonts                               | Máy đang ngoại tuyến hoặc bị chặn `fonts.googleapis.com`. Bật Internet rồi build lại.                                                                                                           |
| Đăng nhập xong vẫn như chưa đăng nhập                        | Cookie bị chặn hoặc `AUTH_SECRET` đã đổi (phiên cũ mất hiệu lực): đăng nhập lại.                                                                                                                |
| `npm install` báo `gyp ERR!` / đòi Python hoặc Visual Studio | Có tệp `package-lock.json` nên npm cố biên dịch `better-sqlite3` từ mã nguồn. Giữ nguyên `.npmrc` (`package-lock=false`), xóa `package-lock.json` và `node_modules` rồi chạy lại `npm install`. |
| Một số từ đã nhập hiển thị loại từ "Khác"                    | Mã loại từ trong từ điển gốc chưa có trong bảng ánh xạ ở `data.ts` (`posNames`).                                                                                                                |

## Nguồn dữ liệu

- Nghĩa, phiên âm, ví dụ: [skypediacode/english-vietnamese-dictionary](https://github.com/skypediacode/english-vietnamese-dictionary) (CC BY-SA 4.0).
- Hình minh họa: Wikipedia (REST API `page/summary`).

---

# Giải thích để bảo vệ đồ án

## 1. Đồ án này nằm ở đâu trong khóa học Next.js Dashboard

| Chương trong khóa học   | Phần tương ứng trong Lexbrick                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Thư mục, CSS, phông chữ | `app/layout.tsx`, `app/globals.css`, `lib/fonts.ts`                                                                               |
| Tạo layout và trang     | `app/layout.tsx` (thanh bên + nội dung), `components/layout/app-sidebar.tsx`, `nav-links.tsx`                                     |
| Chuyển trang            | `Link`, `usePathname` trong `components/layout/nav-links.tsx`; `proxy.ts`                                                         |
| Cơ sở dữ liệu           | Neon PostgreSQL, `app/seed/route.ts` (giống `/seed` của khóa học), `lib/db/postgres.ts`                                           |
| Lấy dữ liệu             | `lib/data/*.ts` (viết SQL bằng thư viện `postgres`)                                                                               |
| Rendering tĩnh / động   | các trang dùng cookie nên là trang động                                                                                           |
| Streaming               | `loading.tsx`, `Suspense`, `components/skeletons/`                                                                                |
| Tìm kiếm và phân trang  | `components/shared/table-search.tsx`, `list-pagination.tsx`, `?query=&page=` ở `saved`, `history`, `admin/users`, `admin/reports` |
| Thay đổi dữ liệu        | Server Action trong `lib/actions/*.ts`, `useActionState`, `.bind(null, id)` ở trang sửa từ                                        |
| Xử lý lỗi               | `error.tsx`, `not-found.tsx`, `notFound()` ở trang sửa từ                                                                         |
| Kiểm tra dữ liệu nhập   | `zod` trong `lib/actions/*.ts`, lỗi từng ô hiện bằng `Field` + `FieldError`                                                       |
| Xác thực                | Better Auth thay NextAuth: `lib/auth.ts`, `proxy.ts`, `lib/session.ts`                                                            |
| Metadata                | `metadata` / `generateMetadata`, `opengraph-image.tsx`, `icon.svg`                                                                |

## 2. Dữ liệu chạy thế nào

- **Hai cơ sở dữ liệu.** `dictionary_en_vi.db` (SQLite, chỉ đọc, ~45 MB) là kho từ gốc. PostgreSQL (Neon) chứa người dùng, từ đã
  lưu, lịch sử và các từ đã dùng. Lần đầu tra một từ, `importFromSqlite` chép từ đó sang PostgreSQL (trong một giao dịch); các lần sau
  chỉ đọc PostgreSQL. Nhờ vậy sửa từ không đụng vào dữ liệu gốc.
- **Từ chung và từ riêng.** Cột `words.created_by` là `NULL` với từ chung. Có số nghĩa là từ do người đó thêm. Một người xem được
  từ chung, từ của chính mình và từ do quản trị viên thêm (điều kiện này nằm ở `visible()` trong `data.ts`).
- **Ai sửa được gì.** Chủ từ sửa từ của mình. Quản trị viên sửa từ chung (không đổi được chữ của từ, để các liên kết cũ vẫn đúng).
  Xóa chỉ áp dụng cho từ của chính mình. Điều kiện kiểm tra nằm ở `saveWord` và `deleteWordAction` trong `actions.ts`.
- **Tìm Việt → Anh.** Khi ô tìm kiếm có chữ tiếng Việt, trình duyệt chuyển sang `/search?q=`; `searchByMeaning` tìm trong cột nghĩa của
  SQLite, nghĩa khớp nguyên câu xếp trước, rồi bắt đầu bằng, rồi chứa.
- **Gợi ý khi gõ sai.** Từ không có sẽ được so với danh sách từ một chữ bằng khoảng cách Damerau-Levenshtein (số lần thêm, xóa, thay,
  đổi chỗ hai chữ liền kề), chọn từ gần nhất và có nhiều nghĩa nhất (`similarWords`).
- **Đăng nhập.** Better Auth lưu người dùng và mật khẩu đã băm trong 4 bảng của nó. Cookie phiên do Better Auth đặt; `proxy.ts` chỉ
  nhìn xem có cookie không để chuyển hướng nhanh, còn kiểm tra thật nằm ở `requireUser()` và `requireAdmin()`.
- **Quên mật khẩu.** Người dùng nhập email, Better Auth tạo mã dùng một lần và gọi `sendResetEmail` (Resend). Dù email có tồn tại hay
  không, màn hình luôn hiện cùng một thông báo để không lộ ai có tài khoản.

## 3. Câu hỏi thường gặp khi bảo vệ

1. **Vì sao dùng hai cơ sở dữ liệu?** SQLite đóng gói sẵn thì tra nhanh, miễn phí và không cần máy chủ; PostgreSQL cần cho dữ liệu
   người dùng vì phải ghi và nhiều người cùng dùng. Vercel không cho ghi vào tệp, nên SQLite chỉ đọc.
2. **Server Component khác Client Component thế nào?** Server Component chạy trên máy chủ, đọc thẳng cơ sở dữ liệu và không gửi mã của
   nó xuống trình duyệt. Client Component (có `"use client"`) chạy trên trình duyệt để có trạng thái và sự kiện, ví dụ ô tìm kiếm.
3. **Server Action là gì?** Hàm chạy trên máy chủ nhưng được gọi từ form hoặc nút bấm, nên không cần tự viết API. Mỗi Server Action
   trong dự án đều tự kiểm tra đăng nhập, vì ai cũng có thể gửi yêu cầu giả tới nó.
4. **Làm sao chống SQL injection?** Mọi giá trị đi qua `${...}` trong câu lệnh `sql` của thư viện `postgres`, được gửi riêng như tham số
   chứ không nối vào chuỗi SQL. Ô tìm kiếm còn thoát các ký tự `%` và `_`.
5. **Vì sao kiểm tra dữ liệu bằng zod, trong khi ô nhập đã có `required`, `maxLength`?** Các thuộc tính HTML chỉ giúp người dùng;
   ai cũng có thể bỏ qua trình duyệt và gửi thẳng dữ liệu, nên máy chủ phải kiểm tra lại.
6. **Vì sao `proxy.ts` chỉ kiểm tra cookie?** Để chuyển hướng nhanh mà không cần hỏi cơ sở dữ liệu. Việc kiểm tra thật nằm trong từng
   trang và từng Server Action, nên dù có ai vượt qua proxy cũng không xem hay sửa được dữ liệu.
7. **Mật khẩu lưu thế nào?** Better Auth băm mật khẩu bằng scrypt trước khi lưu; cơ sở dữ liệu không chứa mật khẩu gốc.
8. **Vì sao chuyển hướng sau đăng nhập phải qua `safeRedirectPath`?** Nếu không, kẻ xấu có thể gửi liên kết `/login?callbackUrl=https://trang-gia-mao`
   để đưa người dùng sang trang giả sau khi đăng nhập. Hàm chỉ chấp nhận đường dẫn bắt đầu bằng một dấu `/`.
9. **Vì sao lịch sử chỉ ghi khi có `?from=search`?** Để việc Next tải trước trang (prefetch) hay mở lại trang không bị tính là một lượt tra.
10. **Xuất CSV có an toàn khi mở bằng Excel không?** Có: tệp có dấu BOM để Excel đọc đúng tiếng Việt, và `papaparse` thêm dấu `'`
    trước ô bắt đầu bằng `=`, `+`, `-`, `@` để Excel không chạy chúng như công thức.
11. **Làm sao thêm một cột vào bảng?** Sửa lược đồ trong `app/seed/route.ts` (và chạy `ALTER TABLE` trên Neon), thêm cột vào kiểu trong
    `definitions.ts`, vào câu SQL trong `data.ts`, rồi hiển thị ở trang.
