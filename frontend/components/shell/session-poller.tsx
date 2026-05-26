"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export function SessionPoller() {
  const router = useRouter();

  useEffect(() => {
    const check = async () => {
      try {
        await api.get("/shop/profile");
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 401) {
          toast.error("Your session has expired. Please sign in again.");
          router.push("/sign-in");
        }
      }
    };

    const id = setInterval(check, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [router]);

  return null;
}
