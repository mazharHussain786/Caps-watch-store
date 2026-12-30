import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getVisibleNavItems } from "@/lib/navbar";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navItems = await getVisibleNavItems();

  return (
    <CartProvider>
      <AnnouncementBar />
      <Navbar items={navItems} />
      <div className="flex-1">{children}</div>
      <Footer />
    </CartProvider>
  );
}
