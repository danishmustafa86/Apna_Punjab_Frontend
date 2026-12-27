import { BottomNav, SiteFooter, SiteHeader } from "@/components/CitizenChrome";

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh]">{children}</main>
      <SiteFooter />
      <BottomNav />
    </>
  );
}
