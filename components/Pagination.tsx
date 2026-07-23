import { PaginationProps } from "@/types/ui";
import { Button } from "./ui/Button";

export const Pagination = ({
  currentPage,
  hasNext,
  hasPrev,
  onPageChange,
  totalPages,
}: PaginationProps) => {
  return (
    <div className="grid justify-center gap-2">
      <span className="text-center text-sm">
        {currentPage} of {totalPages}
      </span>
      <div className="flex justify-center gap-x-2">
        <Button
          label="Prev"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPrev}
          variant={!hasPrev ? "disabled" : "primary"}
        />
        <Button
          label="Next"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNext}
          variant={!hasNext ? "disabled" : "primary"}
        />
      </div>
    </div>
  );
};
