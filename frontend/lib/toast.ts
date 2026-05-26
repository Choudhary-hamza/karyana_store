import { toast } from "sonner";
import { ApiError } from "@/lib/api";

export function toastSuccess(msg: string) {
  toast.success(msg);
}

export function toastError(err: unknown) {
  const message =
    err instanceof ApiError ? err.message : "Something went wrong.";
  toast.error(message);
}
