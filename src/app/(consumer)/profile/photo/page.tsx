"use client";

import { Button } from "@/components/ui/button";
import ProfileAvatarEditor from "@/features/profile/ProfileAvatarEditor";
import { FieldLabel, SettingsPage } from "@/features/profile/SettingsPage";
import { useClientSession } from "@/hooks/useClientSession";
import { UserRound } from "lucide-react";
import Image from "next/image";

export default function ProfilePhotoPage() {
  const { session } = useClientSession();
  const name = session?.name || session?.email || "";

  return (
    <SettingsPage title="Photo" description="Add a nice photo of yourself for your profile">
      <FieldLabel>Image preview</FieldLabel>
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/50">
        {session?.imageUrl ? (
          <Image
            src={session.imageUrl}
            alt="Your profile photo"
            fill
            sizes="576px"
            className="object-contain"
          />
        ) : (
          <UserRound className="size-24 text-muted-foreground/40" strokeWidth={1.25} />
        )}
      </div>

      <div className="mt-6">
        <FieldLabel>Add / change image</FieldLabel>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-muted-foreground">
            JPG, PNG or WebP, up to 10 MB. You can crop it before saving.
          </p>
          <ProfileAvatarEditor
            imageUrl={session?.imageUrl}
            name={name}
            trigger={
              <Button type="button" variant="outline" className="px-6">
                Upload image
              </Button>
            }
          />
        </div>
      </div>
    </SettingsPage>
  );
}
