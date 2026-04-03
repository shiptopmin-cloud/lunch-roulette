import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "점심 메뉴 룰렛 🎰",
  description: "오늘 점심 뭐 먹지? 룰렛으로 결정해요!",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        {children}
      </body>
    </html>
  );
}
