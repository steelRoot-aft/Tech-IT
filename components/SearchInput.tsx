import { useState } from "react";
import { formatNumber } from "@/lib/utils";
import { Button } from "./ui/Button";
import { SearchInputProps } from "@/types/ui";

export const SearchInput = ({
  hasVideo,
  onChange,
  total,
  search,
  setSearch,
}: SearchInputProps) => {
  const [draft, setDraft] = useState(search);

  const submitSearch = () => setSearch(draft);

  return (
    <div className="grid gap-y-2">
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <input
          type="text"
          placeholder="Search for a product..."
          className="rounded-md border px-3 py-2"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitSearch()}
        />
        <Button label="Search" type="button" onClick={submitSearch} />
      </div>
      <div className="flex items-center justify-between">
        <label className="flex w-fit items-center gap-x-2">
          <input
            type="checkbox"
            checked={hasVideo}
            className="h-4 w-4"
            onChange={() => onChange()}
          />
          <span>Without video</span>
        </label>
        <span className="text-sm">Total: {formatNumber(total)}</span>
      </div>
    </div>
  );
};
