import { AppRouter } from "@/lib/trpc/routers/_app";
import { inferRouterOutputs } from "@trpc/server";

export type ProductListQuery = inferRouterOutputs<AppRouter>["product"]["list"];

export type VideoCandidateRaw = {
  videoId: string;
  title: string;
  channel: string;
  publishedAt: string;
  description: string;
};