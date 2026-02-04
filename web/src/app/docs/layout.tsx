import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "문서화",
    description: "Tree Master Antigravity Kit 가이드 및 API 문서",
};

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
