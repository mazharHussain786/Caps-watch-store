import type { Metadata } from "next";
import { DM_Sans, Noto_Nastaliq_Urdu } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/AuthProvider";
import { StoreSettingsProvider } from "@/components/StoreSettingsProvider";
import { getStoreSettings } from "@/lib/settings";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "600"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getStoreSettings();

  return {
    title: {
      default: `${name} | Namaz Topi & Prayer Caps`,
      template: `%s | ${name}`,
    },
    description:
      "Premium prayer caps for daily salah, Jummah, and gifting. Soft cotton, hard caps, summer mesh, and embroidered namaz topi with cash on delivery across Pakistan.",
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getStoreSettings();

  return (
    <html
      lang="en"
      data-scroll-behavior="auto"
      className={`${dmSans.variable} ${nastaliq.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-ink">
        <NextTopLoader
          color="#121212"
          height={3}
          showSpinner={false}
          shadow={false}
          showForHashAnchor={false}
        />
        <AuthProvider>
          <StoreSettingsProvider initial={settings}>
            <div className="flex-1">{children}</div>
          </StoreSettingsProvider>
        </AuthProvider>
        <Toaster
          position="top-right"
          offset={96}
          mobileOffset={16}
          toastOptions={{
            classNames: {
              toast:
                "border border-neutral-200 bg-white text-ink shadow-lg font-sans",
              title: "text-sm font-semibold text-ink",
              description: "text-sm text-neutral-600",
              actionButton: "!bg-ink !text-white !text-xs !font-semibold",
            },
          }}
        />
      </body>
    </html>
  );
}
