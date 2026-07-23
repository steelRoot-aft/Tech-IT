import { ButtonHTMLAttributes } from "react";
import { ProductListQuery } from "./data";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "danger" | "success" | "disabled";
  label: string;
};

export type BadgeProps = {
  label: string;
  variant?: "pending" | "danger" | "success";
  className?: string;
};

export type ItemListProps = {
  product: ProductListQuery["products"][0];
  hasProductVideo: boolean;
  hasAiAccuracy: boolean;
  onOpenModal: (product: number) => void;
};

export type SearchInputProps = {
  hasVideo: boolean;
  onChange: () => void;
  total: number;
  search: string;
  setSearch: (value: string) => void;
};

export type PaginationProps = {
  currentPage: number;
  hasNext: boolean;
  hasPrev: boolean;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
};
