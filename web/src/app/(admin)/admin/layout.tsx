import type { Metadata } from "next";
import { AdminLayoutWrapper } from "@/modules/admin/components/AdminLayoutWrapper";

export const metadata: Metadata = {
    title: "관리자 시스템 | Tree Master",
    description: "Tree Master 수목 데이터 및 시스템 관리 콘솔",
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminLayoutWrapper>{children}</AdminLayoutWrapper>;
}
