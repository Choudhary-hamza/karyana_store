"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  LineChart,
  Package,
  Truck,
  Users,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Shopkeeper } from "@/lib/types/shopkeeper";
import { usePageTitle } from "@/context/page-title-context";

const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "New Sale", path: "/sales/new", icon: ShoppingCart, primary: true },
  { label: "Sales History", path: "/sales", icon: Receipt },
  { label: "Sales Report", path: "/sales/report", icon: LineChart },
  { label: "Products", path: "/products", icon: Package },
  { label: "Suppliers", path: "/suppliers", icon: Truck },
  { label: "Customers (Khata)", path: "/customers", icon: Users },
  { label: "Profile", path: "/profile", icon: User },
] as const;

function isActive(pathname: string, path: string): boolean {
  if (path === "/sales") return pathname === "/sales";
  return pathname === path || pathname.startsWith(path + "/");
}

interface AppSidebarProps {
  shopkeeper: Shopkeeper;
}

function SidebarContent({
  shopkeeper,
  onClose,
}: {
  shopkeeper: Shopkeeper;
  onClose?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-default flex items-start justify-between">
        <div className="min-w-0">
          <p className="font-bold text-primary truncate">{shopkeeper.shopName}</p>
          <p className="text-sm text-muted truncate">{shopkeeper.fullName}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 mt-0.5 flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-subtle transition-colors"
            aria-label="Close menu"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const { label, path, icon: Icon } = item;
          const primary = "primary" in item && item.primary;
          if (primary) {
            return (
              <Link
                key={path}
                href={path}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-brand text-brand-on font-medium text-sm hover:bg-brand-hover transition-colors"
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </Link>
            );
          }

          const active = isActive(pathname, path);
          return (
            <Link
              key={path}
              href={path}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-brand-dim text-brand border-l-2 border-brand px-[10px]"
                  : "text-secondary hover:bg-subtle px-3"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppSidebar({ shopkeeper }: AppSidebarProps) {
  const { sidebarOpen, setSidebarOpen } = usePageTitle();

  return (
    <>
      {/* Desktop: fixed sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-60 bg-surface border-r border-default flex-col z-20">
        <SidebarContent shopkeeper={shopkeeper} />
      </aside>

      {/* Mobile: overlay drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-black/50" />
        </div>
      )}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-60 bg-surface border-r border-default flex flex-col z-40 transition-transform duration-200 md:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent
          shopkeeper={shopkeeper}
          onClose={() => setSidebarOpen(false)}
        />
      </aside>
    </>
  );
}
