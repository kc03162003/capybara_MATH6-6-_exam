import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '卡皮巴拉數學敲敲樂',
  description: '在溫暖的聖誕村中，先用紙筆計算，再敲出正確答案。',
  metadataBase: new URL('https://capybara-math-christmas.steelycube2.chatgpt.site'),
  openGraph: {
    title: '卡皮巴拉數學敲敲樂',
    description: '先用紙筆算，再敲出正確答案！',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '卡皮巴拉數學敲敲樂',
    description: '先用紙筆算，再敲出正確答案！',
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
