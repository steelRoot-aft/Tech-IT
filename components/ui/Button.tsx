import { cn } from "@/lib/utils";
import { ButtonProps } from "@/types/ui";

export const Button = ({
  className,
  variant = "primary",
  label,
  ...props
}: ButtonProps) => {
  const styleMap = {
    primary:
      "hover:bg-gray-700 hover:border-gray-700 text-gray-200 active:bg-gray-800 ",
    danger:
      "border-red-700 text-red-500 hover:bg-red-700 hover:text-red-100 active:bg-red-800 ",
    success:
      "border-green-700 text-green-500 hover:bg-green-700 hover:text-green-100 active:bg-green-800",
    disabled: "cursor-not-allowed opacity-50",
  };

  return (
    <button
      className={cn(
        "w-fit cursor-pointer rounded-md border px-3 py-1 text-sm duration-300 active:scale-95",
        styleMap[variant],
        className,
      )}
      {...props}
    >
      {label}
    </button>
  );
};
