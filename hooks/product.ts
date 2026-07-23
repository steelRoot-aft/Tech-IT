import { toast } from "react-toastify";
import { api } from "@/lib/trpc/client";
import { ListQueryInput } from "@/types/server.validation";
import { queryDefaults } from "./queryDefaults";
import { hours } from "@/lib/timesCalc";

export const useGetList = ({ page, hasVideo, search }: ListQueryInput) => {
  return api.product.list.useQuery(
    { page, hasVideo, search },
    {
      ...queryDefaults,
      staleTime: hours(5),
    },
  );
};

export const useSearchYoutube = () => {
  const utils = api.useUtils();

  return api.product.searchYoutube.useMutation({
    onSuccess: () => {
      utils.product.list.invalidate();
      toast.success("Search complete");
    },
    onError: (error) => toast.error(error.message),
  });
};

export const useGetProduct = (id: number) => {
  return api.product.get.useQuery({ id }, { ...queryDefaults, enabled: !!id });
};

export const useAccessProduct = () => {
  const utils = api.useUtils();

  return api.product.accessProduct.useMutation({
    onSuccess: () => {
      utils.product.list.invalidate();
      toast.success("Video confirmed manually");
    },
    onError: (error) => toast.error(error.message),
  });
};
