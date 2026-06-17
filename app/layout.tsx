import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "每日 AI 灵感日报",
  description: "AI 领域的每日资讯与灵感",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
