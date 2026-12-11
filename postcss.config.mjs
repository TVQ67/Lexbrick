// Cấu hình PostCSS: Tailwind CSS v4 chạy qua plugin này khi Next.js xử lý tệp CSS
const config = {
  // danh sách plugin PostCSS
  plugins: {
    // plugin chính thức của Tailwind v4, không cần tệp tailwind.config
    "@tailwindcss/postcss": {},
  },
};

// xuất cấu hình
export default config;
