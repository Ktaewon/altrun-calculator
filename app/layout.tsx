import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import Link from "next/link";
import Script from "next/script";
import { siteDescription, siteKeywords, siteName, siteTitle, siteUrl } from "@/lib/site";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { QuoteProvider } from "@/components/QuoteProvider";

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: siteTitle,
        template: `%s | ${siteName}`,
    },
    description: siteDescription,
    keywords: siteKeywords,
    applicationName: siteName,
    icons: {
        icon: "/phone-cost-mark.svg",
        shortcut: "/phone-cost-mark.svg",
        apple: "/phone-cost-mark.svg",
    },
    alternates: {
        canonical: "/",
    },
    robots: {
        index: true,
        follow: true,
    },
    openGraph: {
        title: siteTitle,
        description: siteDescription,
        type: "website",
        url: siteUrl,
        siteName,
        locale: "ko_KR",
    },
    twitter: {
        card: "summary",
        title: siteTitle,
        description: siteDescription,
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const themeScript = `
        (() => {
            try {
                const stored = localStorage.getItem('theme-preference');
                const theme = stored === 'dark' || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
                    ? 'dark' : 'light';
                document.documentElement.dataset.theme = theme;
                document.documentElement.style.colorScheme = theme;
            } catch (error) {
                document.documentElement.dataset.theme = 'light';
                document.documentElement.style.colorScheme = 'light';
            }
        })();
    `;

    return (
        <html lang="ko" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body>
                <a className="skip-link" href="#content">본문 바로가기</a>
                <Navbar />
                <QuoteProvider>
                    <main id="content">{children}</main>
                </QuoteProvider>
                <footer className="site-footer">
                    <p>&copy; 2026 {siteName}</p>
                    <div className="site-footer-links">
                        <Link href="/privacy">개인정보처리방침</Link>
                        <Link href="/guide">구매 가이드</Link>
                    </div>
                </footer>
                <Script
                    src="https://static.cloudflareinsights.com/beacon.min.js"
                    strategy="afterInteractive"
                    defer
                    data-cf-beacon='{"token":"3e17856be4a54538b35f196ab33a3f0b"}'
                />
            </body>
        </html>
    );
}
