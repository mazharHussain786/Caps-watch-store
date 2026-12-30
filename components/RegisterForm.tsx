"use client";

import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useForm } from "react-hook-form";

type RegisterValues = {
  name: string;
  email: string;
  password: string;
};

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = useForm<RegisterValues>({
    mode: "onChange",
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values: RegisterValues) {
    setError("");

    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(data.error ?? "Could not create account.");
      return;
    }

    await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
      <label className="block">
        <span className="text-sm font-semibold text-ink">Name</span>
        <input
          autoFocus
          {...register("name", { required: true })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-ink">Email</span>
        <input
          type="email"
          {...register("email", { required: true })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-ink">Password</span>
        <input
          type="password"
          {...register("password", { required: true, minLength: 6 })}
          className="mt-2 h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-ink"
        />
      </label>
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting || !isValid}
        className="h-11 w-full bg-ink text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
