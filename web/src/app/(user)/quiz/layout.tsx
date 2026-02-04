import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "수목 퀴즈",
    description: "다양한 나무 힌트를 보고 이름을 맞춰보세요. 학습한 내용을 퀴즈로 복습할 수 있습니다.",
};

export default function QuizLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
