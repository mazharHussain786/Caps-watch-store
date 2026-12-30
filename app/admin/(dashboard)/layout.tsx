import { AdminGate } from "@/components/admin/AdminGate";

export const instant = false;

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminGate>{children}</AdminGate>;
}
