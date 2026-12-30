"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useState } from "react";
import { useForm } from "react-hook-form";

type LoginValues = {
  email: string;
  password: string;
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = useForm<LoginValues>({
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError("");

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (result?.error) {
      setError("Wrong email or password.");
      return;
    }

    const session = await getSession();
    const next = searchParams.get("next");
    if (next?.startsWith("/")) {
      router.push(next);
    } else if (session?.user?.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/");
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
      <label className="block">
        <span className="text-sm font-semibold text-ink">Email</span>
        <input
          type="email"
          autoFocus
          {...register("email", { required: true })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-ink">Password</span>
        <input
          type="password"
          {...register("password", { required: true })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
      </label>
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting || !isValid}
        className="h-11 w-full bg-ink text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
