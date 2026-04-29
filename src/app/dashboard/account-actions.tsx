"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Trash2Icon } from "lucide-react";
import { signOut, deleteAccount } from "@/actions/auth";
import { clearSession } from "@/lib/auth/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function AccountActions() {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label="Refresh measurements"
        title="Refresh measurements"
        onClick={() => window.location.reload()}
      >
        <RefreshCw className="transition-transform duration-500 ease-out group-hover/button:rotate-180" />
      </Button>

      <Button
        variant="outline"
        onClick={async () => {
          await signOut();
          clearSession();
          toast.success("Signed out");
          router.push("/");
        }}
      >
        Sign out
      </Button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">Delete account</Button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete account?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Your account and all active
              sessions will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="outline" disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={async (e) => {
                e.preventDefault();
                setIsDeleting(true);
                const result = await deleteAccount();
                if (result?.error) {
                  toast.error(result.error);
                  setIsDeleting(false);
                  return;
                }
                clearSession();
                toast.success("Account deleted");
                router.push("/");
              }}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}