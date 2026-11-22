"use client";
import { Form } from "@/components/Form/Form";
import TextInput from "@/components/Form/TextInput";
import PasswordStrength from "@/components/Form/PasswordStrength";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldLabel, SettingsPage } from "@/features/profile/SettingsPage";
import { useResetPasswordMutation } from "@/hooks/auth.hook";
import { useClientSession } from "@/hooks/useClientSession";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const passwordSchema = z
  .object({
    oldPassword: z
      .string({ message: "Current password is required" })
      .min(8, { message: "Current password must be at least 8 characters" }),
    newPassword: z
      .string()
      .min(8, { message: "New password must be at least 8 characters" }),
    confirmPassword: z
      .string()
      .min(8, { message: "Please re-type your new password" }),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((v) => v.newPassword !== v.oldPassword, {
    message: "New password must be different from your current password",
    path: ["newPassword"],
  });

export default function AccountSecurityPage() {
  const { session } = useClientSession();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const form = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });
  const newPassword = form.watch("newPassword");

  const submit = async (values: z.infer<typeof passwordSchema>) => {
    const toastId = toast.loading("Changing password…");
    try {
      const response = await resetPassword({
        requestType: "change_password",
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      }).unwrap();
      if (response.success) {
        toast.success(response.message, { id: toastId });
        form.reset();
      } else {
        toast.error(response.message, { id: toastId });
      }
    } catch {
      toast.error("Failed to change your password.", { id: toastId });
    }
  };

  return (
    <SettingsPage
      title="Account security"
      description="Edit your account settings and change your password here"
    >
      <div>
        <FieldLabel>Email</FieldLabel>
        <Input value={session?.email ?? ""} readOnly disabled aria-label="Email" />
      </div>

      <hr className="my-8 border-border" />

      <Form schema={passwordSchema} {...form}>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-5">
          <TextInput
            name="oldPassword"
            label="Current password"
            type="password"
            placeholder="Enter current password"
            required
          />
          <div className="space-y-3">
            <TextInput
              name="newPassword"
              label="New password"
              type="password"
              placeholder="Enter new password"
              required
            />
            {newPassword && <PasswordStrength password={newPassword} />}
          </div>
          <TextInput
            name="confirmPassword"
            label="Confirm new password"
            type="password"
            placeholder="Re-type new password"
            required
          />
          <Button type="submit" disabled={isLoading} className="px-6">
            {isLoading ? "Changing…" : "Change password"}
          </Button>
        </form>
      </Form>
    </SettingsPage>
  );
}
