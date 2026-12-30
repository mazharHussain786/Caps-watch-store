"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export function AdminGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data, status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?next=/admin");
    }
    if (status === "authenticated" && data.user.role !== "admin") {
      router.replace("/");
    }
  }, [data, router, status]);

  if (status !== "authenticated" || data.user.role !== "admin") {
    return <div className="min-h-screen bg-neutral-50" />;
  }

  return <AdminShell>{children}</AdminShell>;
}
