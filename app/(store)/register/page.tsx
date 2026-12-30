import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/RegisterForm";
import { StoreNameLabel } from "@/components/StoreNameLabel";

export const metadata: Metadata = {
  title: "Create account",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm border border-neutral-200 bg-white p-6">
        <StoreNameLabel className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500" />
        <h1 className="mt-2 text-2xl font-semibold text-ink">Create account</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Register as a customer. Admin access is assigned separately.
        </p>
        <RegisterForm />
        <p className="mt-4 text-sm text-neutral-600">
          Already have an account?{" "}
          <Link href="/login" className="underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
