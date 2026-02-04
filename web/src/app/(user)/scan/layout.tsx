import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "QR 스캔",
    description: "나무의 QR 코드를 스캔하여 상세 정보를 확인하고 학습 기록을 남기세요.",
};

export default function ScanLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
