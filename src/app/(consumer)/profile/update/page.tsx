import { redirect } from "next/navigation";

// Old URL kept for existing links; profile editing now lives at /profile.
export default function UpdateProfileRedirect() {
  redirect("/profile");
}
