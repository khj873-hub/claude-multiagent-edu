import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { course } from "@/lib/course";

export const metadata: Metadata = {
  title: { default: course.title, template: `%s · ${course.title}` },
  description: "오케스트레이터와 서브 에이전트가 역할을 나눠 일하는 멀티에이전트 팀을 직접 만드는 5회차 실습 과정",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap"
        />
      </head>
      <body>
        <a href="#main" className="skip">본문으로 건너뛰기</a>
        <header className="topbar">
          <div className="wrap topbar-in">
            <Link href="/" className="brand">{course.title}</Link>
            <span className="brand-sub">{course.subtitle}</span>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap footer-in">
            <span>{course.instructor}</span>
            <span>세부 자료는 노션에서 계속 업데이트됩니다.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
