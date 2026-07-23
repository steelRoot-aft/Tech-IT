"use client";

import { useState } from "react";
import { ProductList } from "./ProductList";
import { SearchInput } from "./SearchInput";
import { Pagination } from "./Pagination";
import { useGetList } from "@/hooks/product";

export const MainSection = () => {
  const [hasVideo, setHasVideo] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState<string>("");
  const { data } = useGetList({ page, hasVideo, search });

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <article className="container py-4">
      <div className="grid gap-y-4 rounded-xl border border-gray-700 bg-gray-800 p-4">
        <SearchInput
          hasVideo={hasVideo}
          total={data?.total ?? 0}
          onChange={() => {
            setHasVideo(!hasVideo);
            setPage(1);
          }}
          search={search}
          setSearch={handleSearch}
        />
        <ProductList data={data?.products} />
        <Pagination
          currentPage={data?.currentPage ?? 1}
          hasNext={data?.hasNext ?? false}
          hasPrev={data?.hasPrev ?? false}
          onPageChange={setPage}
          totalPages={data?.totalPages ?? 1}
        />
      </div>
    </article>
  );
};
