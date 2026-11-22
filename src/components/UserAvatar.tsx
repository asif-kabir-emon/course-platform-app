import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/**
 * The single avatar style used everywhere a user's photo appears
 * (navbar, profile menu, account settings), so they always match.
 */
export default function UserAvatar({
  imageUrl,
  name,
  className,
  fallbackClassName,
}: {
  imageUrl?: string | null;
  name?: string | null;
  className?: string;
  fallbackClassName?: string;
}) {
  const initial = (name?.trim().charAt(0) || "?").toUpperCase();

  return (
    <Avatar className={cn("size-10", className)}>
      <AvatarImage src={imageUrl || ""} alt="" className="object-cover" />
      <AvatarFallback
        className={cn(
          "bg-primary font-semibold text-primary-foreground",
          fallbackClassName,
        )}
      >
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
