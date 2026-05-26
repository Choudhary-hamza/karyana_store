"use client";

import { useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/hooks/use-session";
import { usePageTitle } from "@/context/page-title-context";
import type { Shopkeeper } from "@/lib/types/shopkeeper";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface AppTopBarProps {
  shopkeeper: Shopkeeper;
}

export function AppTopBar({ shopkeeper }: AppTopBarProps) {
  const { title, setSidebarOpen } = usePageTitle();
  const { signOut } = useSession();
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 md:left-60 right-0 h-14 bg-surface border-b border-default flex items-center justify-between px-4 md:px-6 z-10">
      <div className="flex items-center gap-3">
        {/* Hamburger — visible on mobile only */}
        <button
          className="md:hidden flex h-8 w-8 items-center justify-center rounded-md text-secondary hover:bg-subtle transition-colors"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <span className="text-sm font-semibold text-primary">{title}</span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          className="h-8 w-8 rounded-full bg-brand text-brand-on text-xs font-semibold flex items-center justify-center hover:bg-brand-hover transition-colors focus:outline-none cursor-pointer"
        >
          {getInitials(shopkeeper.fullName)}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => router.push("/profile")}>
            Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={signOut}>
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
