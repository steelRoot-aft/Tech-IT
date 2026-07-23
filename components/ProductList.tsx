"use client";

import { ProductListQuery } from "@/types/data";
import { ItemList } from "./ItemList";
import { Loader } from "./ui/Loader";
import { Modal } from "./Modal";
import { useState } from "react";

export const ProductList = ({
  data,
}: {
  data: ProductListQuery["products"] | undefined;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (!data) {
    return (
      <div className="grid h-[70vh] items-center justify-center py-10">
        <Loader />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="grid h-[70vh] items-center justify-center py-10">
        <p>No products found</p>
      </div>
    );
  }

  return (
    <>
      <div className="max-h-[70vh] scrollbar-thin scrollbar-thumb-gray-100 overflow-y-auto">
        <table className="w-full table-auto border-separate border-spacing-0">
          <thead className="sticky top-0 bg-gray-900">
            <tr>
              <th className="list-header">Name</th>
              <th className="list-header">Video</th>
              <th className="list-header">AI accuracy</th>
              <th className="list-header">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((product) => {
              const hasProductVideo = product.youtubeUrl !== null;
              const hasAiAccuracy = product.aiAccuracy !== null;

              return (
                <ItemList
                  key={product.id}
                  product={product}
                  hasProductVideo={hasProductVideo}
                  hasAiAccuracy={hasAiAccuracy}
                  onOpenModal={(productId) => {
                    setIsOpen(true);
                    setSelectedId(productId);
                  }}
                />
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal
        isOpen={isOpen}
        productId={selectedId!}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};
