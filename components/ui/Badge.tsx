import { cn } from "@/lib/utils";
import { BadgeProps } from "@/types/ui";

export const Badge = ({
  label,
  variant = "pending",
  className,
}: BadgeProps) => {
  const styleMap: Record<NonNullable<BadgeProps["variant"]>, string> = {
    pending: "bg-yellow-700/50 text-gray-200 border-yellow-600",
    danger: "bg-red-700/60 text-red-50 border-red-600",
    success: "bg-green-700/60 border-green-600 text-green-50",
  };

  const iconVariantMap: Record<NonNullable<BadgeProps["variant"]>, string> = {
    pending: "",
    danger: "✕",
    success: "✓",
  };

  return (
    <div
      className={cn(
        "w-fit rounded-full border px-2 py-1 text-xs",
        styleMap[variant],
        className,
      )}
    >
      {iconVariantMap[variant]} {label}
    </div>
  );
};
