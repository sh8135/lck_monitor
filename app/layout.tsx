import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "LCK Monitor | Esports Intelligence", description: "LCK 기록 및 경기 데이터 분석 플랫폼" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="ko"><body>{children}</body></html>; }
