"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";

export function useSession() {
  const router = useRouter();

  async function signOut() {
    try {
      await api.get("/auth/signout");
    } catch {
      // proceed regardless — cookie may already be cleared
    }
    toast.success("Signed out successfully");
    router.push("/sign-in");
    router.refresh();
  }

  return { signOut };
}
