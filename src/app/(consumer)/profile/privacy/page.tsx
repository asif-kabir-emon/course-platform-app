"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { handleSignOut } from "@/components/ProfileMenu";
import { authKey } from "@/constants/AuthKey.constant";
import { isAdminRole } from "@/constants/UserRole.constant";
import { FieldLabel, SettingsPage } from "@/features/profile/SettingsPage";
import { useClientSession } from "@/hooks/useClientSession";
import { apiClient } from "@/service/api-client";
import Cookies from "js-cookie";
import { useState } from "react";
import { toast } from "sonner";

export default function PrivacyPage() {
  const { session } = useClientSession();
  const isAdmin = isAdminRole(session?.role);
  const [exporting, setExporting] = useState(false);

  const exportData = async () => {
    setExporting(true);
    try {
      const response = await fetch("/api/profile/data-export", {
        headers: { Authorization: `Bearer ${Cookies.get(authKey)}` },
      });
      if (!response.ok) return toast.error("Could not export your account data.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "account-data.json";
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <SettingsPage title="Privacy" description="Manage your personal data and account">
      <section>
        <FieldLabel>Download your data</FieldLabel>
        <p className="text-sm text-muted-foreground">
          Get a copy of your profile, purchases and learning activity as a JSON file.
        </p>
        <Button variant="outline" className="mt-4 px-6" onClick={exportData} disabled={exporting}>
          {exporting ? "Preparing…" : "Download data"}
        </Button>
      </section>

      <hr className="my-8 border-border" />

      <section>
        <FieldLabel>Close account</FieldLabel>
        {isAdmin ? (
          <p className="text-sm text-muted-foreground">
            Administrator accounts must be removed by another super administrator.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-destructive">Warning:</span> If you
              close your account, you will lose access to all of your courses
              permanently. This cannot be undone.
            </p>
            <CloseAccountDialog />
          </>
        )}
      </section>
    </SettingsPage>
  );
}

function CloseAccountDialog() {
  const [confirmText, setConfirmText] = useState("");
  const [closing, setClosing] = useState(false);

  const closeAccount = async () => {
    setClosing(true);
    const result = await apiClient("/profile/account", { method: "DELETE" });
    if (!result.success) {
      setClosing(false);
      return toast.error(result.message);
    }
    toast.success(result.message);
    handleSignOut();
  };

  return (
    <Dialog onOpenChange={(open) => !open && setConfirmText("")}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="mt-4 px-6">
          Close account
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Close your account?</DialogTitle>
          <DialogDescription>
            Your account will be deleted and you will lose access to all of your
            courses. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div>
          <label htmlFor="confirm-close" className="text-sm">
            Type <span className="font-mono font-semibold">DELETE</span> to confirm
          </label>
          <Input
            id="confirm-close"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
            className="mt-2"
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            variant="destructive"
            disabled={confirmText !== "DELETE" || closing}
            onClick={closeAccount}
          >
            {closing ? "Closing…" : "Close account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
