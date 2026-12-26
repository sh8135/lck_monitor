import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "LCK Monitor | 비공식 팬 통계", description: "LCK 경기 기록 및 통계를 독립적으로 분석하는 비공식 비영리 팬 사이트" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="ko"><body>{children}</body></html>; }
