import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { StoreNameLabel } from "@/components/StoreNameLabel";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm border border-neutral-200 bg-white p-6">
        <StoreNameLabel className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500" />
        <h1 className="mt-2 text-2xl font-semibold text-ink">Sign in</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Use your email and password to continue.
        </p>
        <Suspense fallback={<div className="mt-8 h-40" />}>
          <LoginForm />
        </Suspense>
        <p className="mt-4 text-sm text-neutral-600">
          New here?{" "}
          <Link href="/register" className="underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
