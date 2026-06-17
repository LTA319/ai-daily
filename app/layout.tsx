import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "每日 AI 灵感日报",
  description: "聚合中英文 AI 资讯，沉淀灵感",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <nav className="border-b-2 border-stone-900 bg-white sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-bold font-serif tracking-wide">
              每日 AI 灵感日报
            </Link>
            <div className="flex gap-6 text-sm font-medium">
              <Link
                href="/"
                className="hover:text-stone-500 transition-colors"
              >
                日报
              </Link>
              <Link
                href="/feeds"
                className="hover:text-stone-500 transition-colors"
              >
                资讯流
              </Link>
              <Link
                href="/inspiration"
                className="hover:text-stone-500 transition-colors"
              >
                灵感库
              </Link>
            </div>
          </div>
        </nav>
        <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
      </body>
    </html>
  );
}
