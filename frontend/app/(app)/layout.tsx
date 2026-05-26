import { requireShopkeeper } from "@/lib/auth";
import { PageTitleProvider } from "@/context/page-title-context";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { AppTopBar } from "@/components/shell/app-top-bar";
import { SessionPoller } from "@/components/shell/session-poller";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const shopkeeper = await requireShopkeeper();

  return (
    <PageTitleProvider>
      <SessionPoller />
      <AppSidebar shopkeeper={shopkeeper} />
      <div className="md:ml-60 min-h-screen flex flex-col">
        <AppTopBar shopkeeper={shopkeeper} />
        <main className="flex-1 p-4 pt-14 md:p-6 md:pt-14 bg-base">{children}</main>
      </div>
    </PageTitleProvider>
  );
}
