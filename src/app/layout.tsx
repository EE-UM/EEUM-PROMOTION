import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import Script from "next/script";

import { campaignCopy } from "@/content/campaign";
import { env } from "@/lib/env";
import { palette } from "@/lib/palette";

import "./globals.css";

// 19안 최종 시안 글꼴. 한글 글리프는 unicode-range 조각으로 필요한 만큼만 받는다
const notoSansKr = Noto_Sans_KR({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: campaignCopy.meta.title,
  description: campaignCopy.meta.description,
  openGraph: {
    title: campaignCopy.meta.title,
    description: campaignCopy.meta.description,
    siteName: "이음",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: palette.campaign,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`h-full ${notoSansKr.variable}`}>
      <body className="min-h-full overflow-x-clip font-sans">
        {children}
        {env.gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${env.gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${env.gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
