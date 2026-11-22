"use client";

import { Form } from "@/components/Form/Form";
import TextInput from "@/components/Form/TextInput";
import { Button } from "@/components/ui/button";
import { SettingsPage } from "@/features/profile/SettingsPage";
import {
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
} from "@/hooks/profile.hook";
import { profileDefaultValues, profileSchema } from "@/schema/profile.schema";
import { authKey } from "@/constants/AuthKey.constant";
import { notifyClientSessionChanged } from "@/lib/clientSession";
import { zodResolver } from "@hookform/resolvers/zod";
import Cookies from "js-cookie";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

export default function ProfilePage() {
  const { data: profileInfo, isLoading } = useGetUserProfileQuery({});

  return (
    <SettingsPage title="Profile" description="Add information about yourself">
      {isLoading ? (
        <div className="space-y-5">
          <div className="skeleton-shimmer h-16 rounded-lg" />
          <div className="skeleton-shimmer h-16 rounded-lg" />
          <div className="skeleton-shimmer h-10 w-24 rounded-lg" />
        </div>
      ) : !profileInfo?.success ? (
        <div className="error-panel">Failed to load your profile. Try refreshing the page.</div>
      ) : (
        <ProfileForm
          profile={profileInfo.data.profile ?? {}}
        />
      )}
    </SettingsPage>
  );
}

function ProfileForm({
  profile,
}: {
  profile: { firstName?: string; lastName?: string };
}) {
  const [updateProfile, { isLoading }] = useUpdateUserProfileMutation();
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      ...profileDefaultValues,
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
    },
  });

  const submit = async (values: z.infer<typeof profileSchema>) => {
    const toastId = toast.loading("Saving…");
    try {
      const response = await updateProfile(values).unwrap();
      if (!response.success) return toast.error(response.message, { id: toastId });
      Cookies.set(authKey, response.data.accessToken, {
        path: "/",
        secure: true,
        sameSite: "strict",
        expires: 28,
      });
      notifyClientSessionChanged();
      form.reset(values);
      toast.success(response.message, { id: toastId });
    } catch {
      toast.error("Failed to update your profile.", { id: toastId });
    }
  };

  return (
    <Form schema={profileSchema} {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-5">
        <TextInput name="firstName" label="First name" placeholder="First name" required />
        <TextInput name="lastName" label="Last name" placeholder="Last name" required />
        <Button type="submit" disabled={isLoading || !form.formState.isDirty} className="px-6">
          {isLoading ? "Saving…" : "Save"}
        </Button>
      </form>
    </Form>
  );
}
