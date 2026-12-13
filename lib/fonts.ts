import { Space_Grotesk, Space_Mono } from "next/font/google";

// Space Grotesk chỉ có tối đa weight 700; font-heading (900) sẽ dùng mặt 700.
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const spaceMono = Space_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});
