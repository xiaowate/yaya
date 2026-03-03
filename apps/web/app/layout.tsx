import type { Metadata } from 'next';
import '@fontsource/manrope';
import '@fontsource/noto-sans-sc';
import './globals.css';

export const metadata: Metadata = {
  title: '英语开口入门 | 英语口语练习官网',
  description:
    '英语开口入门官方网站：通过学句子、跟读评测、AI 对话与复习打卡，帮助你稳定提升英语口语。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
