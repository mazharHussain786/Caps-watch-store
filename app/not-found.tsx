import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-start px-4 py-20 sm:px-6">
      <h1 className="text-3xl font-semibold text-ink">Page not found</h1>
      <p className="mt-3 text-sm text-neutral-600">
        This product or page is not available.
      </p>
      <Link
        href="/"
        className="mt-6 bg-ink px-5 py-3 text-sm font-semibold text-white"
      >
        Back to home
      </Link>
    </main>
  );
}
