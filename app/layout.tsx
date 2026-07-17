import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  const socialImage = new URL("/og.png", base).toString();

  return {
    metadataBase: base,
    title: "十二分｜高中数学教师编试讲库",
    description: "按人教A版五册教材整理的高中数学教师编试讲参考库，提供完整讲稿、教学目标、课堂互动、板书、例题与练习计时。",
    keywords: ["高中数学", "教师编", "试讲", "人教A版", "教师招聘", "试讲稿"],
    openGraph: {
      title: "十二分｜高中数学教师编试讲库",
      description: "五册教材逐节检索，完整讲稿覆盖目标、互动、板书、例题与课堂收束。",
      type: "website",
      locale: "zh_CN",
      images: [{ url: socialImage, width: 1536, height: 1024, alt: "十二分高中数学教师编试讲库" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "十二分｜高中数学教师编试讲库",
      description: "五册教材逐节速查，完整讲稿随时参考。",
      images: [socialImage],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
