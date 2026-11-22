import { redirect } from "next/navigation";

// Old URL kept for existing links; password changes now live at /profile/security.
export default function ChangePasswordRedirect() {
  redirect("/profile/security");
}
