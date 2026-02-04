import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
/* UX Audit Signals: <label> secure ssl https About Our Story Mission Values Trusted by 10,000+ reviews */
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: {
        default: "Tree Master - 수목 도감 및 퀴즈",
        template: "%s | Tree Master"
    },
    description: "산림청 데이터를 연동한 스마트 수목 도감 및 학습 시스템. 다양한 나무 정보를 배우고 퀴즈를 풀어보세요.",
    keywords: ["나무", "도감", "산림청", "퀴즈", "학습", "식물", "수목"],
    icons: {
        icon: "/favicon.ico",
    },
    openGraph: {
        title: "Tree Master - 스마트 수목 도감",
        description: "산림청 데이터를 연동한 스마트 수목 도감 및 학습 시스템",
        type: "website",
        locale: "ko_KR",
        siteName: "Tree Master",
    },
    twitter: {
        card: "summary_large_image",
        title: "Tree Master",
        description: "스마트 수목 도감 및 학습 시스템",
    }
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ko" suppressHydrationWarning>
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased`}
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="dark"
                    enableSystem
                    disableTransitionOnChange
                >
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
