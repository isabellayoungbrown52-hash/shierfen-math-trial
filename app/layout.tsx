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
    title: "十二分｜高中数学 12 分钟试讲库",
    description: "按人教A版五册教材整理的高中数学无生试讲参考库，支持课题检索、卡壳速查、12分钟提纲、练习计时与来源追溯。",
    keywords: ["高中数学", "教师编", "试讲", "人教A版", "12分钟试讲", "教师招聘"],
    openGraph: {
      title: "十二分｜高中数学 12 分钟试讲库",
      description: "五册教材，逐节检索；卡壳时三步找回讲课思路。",
      type: "website",
      locale: "zh_CN",
      images: [{ url: socialImage, width: 1536, height: 1024, alt: "十二分高中数学12分钟试讲库" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "十二分｜高中数学 12 分钟试讲库",
      description: "五册教材，逐节速查，卡壳救场。",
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
