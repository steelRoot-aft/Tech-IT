import Link from "next/link";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { ItemListProps } from "@/types/ui";
import { useSearchYoutube } from "@/hooks/product";

export const ItemList = ({
  product,
  hasProductVideo,
  hasAiAccuracy,
  onOpenModal,
}: ItemListProps) => {
  const { mutate, isPending } = useSearchYoutube();

  const handleClick = () => {
    if (isPending) return;

    if (hasAiAccuracy && !product.readyForReview) {
      onOpenModal(product.id);
    } else {
      mutate({ id: product.id });
    }
  };

  return (
    <tr className="duration-300 hover:bg-gray-900">
      <td className="px-3 text-sm">{product.name}</td>
      <td className="text-center">
        {hasProductVideo ? (
          <Link
            href={product.youtubeUrl!}
            target="_blank"
            className="text-blue-500 underline underline-offset-2"
          >
            Link
          </Link>
        ) : (
          "—"
        )}
      </td>
      <td className="text-center">
        {hasAiAccuracy || isPending || hasProductVideo ? (
          <Badge
            className="mx-auto"
            label={
              isPending
                ? "pending"
                : hasAiAccuracy
                  ? String(product.aiAccuracy)
                  : "not checked"
            }
            variant={
              isPending
                ? "pending"
                : hasAiAccuracy
                  ? product.readyForReview
                    ? "success"
                    : "danger"
                  : "pending"
            }
          />
        ) : (
          "—"
        )}
      </td>
      <td className="py- mx-auto py-3 text-center">
        <Button
          label={
            isPending
              ? "Searching…"
              : !hasAiAccuracy
                ? hasProductVideo
                  ? "Re-search"
                  : "Find video"
                : product.readyForReview
                  ? "Re-search"
                  : "Review"
          }
          disabled={isPending}
          variant={isPending ? "disabled" : "primary"}
          onClick={() => handleClick()}
        />
      </td>
    </tr>
  );
};
