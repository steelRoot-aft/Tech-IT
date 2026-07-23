import {
  AccessProductInput,
  GetProductInput,
  ListQueryInput,
  SearchYoutubeInput,
} from "@/types/server.validation";
import { publicProcedure, router } from "../trpc";
import {
  accessProductService,
  getProductService,
  listService,
  searchYoutubeService,
} from "../services/product.services";

export const productRouter = router({
  list: publicProcedure
    .input(ListQueryInput)
    .query(async ({ ctx, input }) => await listService(ctx, input)),

  searchYoutube: publicProcedure
    .input(SearchYoutubeInput)
    .mutation(async ({ ctx, input }) => await searchYoutubeService(ctx, input)),

  get: publicProcedure
    .input(GetProductInput)
    .query(async ({ ctx, input }) => await getProductService(ctx, input)),
  
  accessProduct: publicProcedure
    .input(AccessProductInput)
    .mutation(async ({ ctx, input }) => await accessProductService(ctx, input)),
});
