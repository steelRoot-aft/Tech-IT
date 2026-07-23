import {
  AccessProductInput,
  GetProductInput,
  ListQueryInput,
  SearchYoutubeInput,
} from "@/types/server.validation";
import { Context } from "../trpc";
import { buildSearchQuery } from "@/lib/youtube/query-builder";
import { TRPCError } from "@trpc/server";
import { searchYoutube } from "@/lib/youtube/youtube-client";
import { consumeToken } from "@/lib/youtube/rate-limiter";
import { aiVerifier } from "@/lib/ai/ai-verifier";
import { resolveMatch } from "@/lib/ai/resolve-match";

const PAGE_SIZE = 20;
const AI_ACCEPT_THRESHOLD = Number(process.env.AI_ACCEPT_THRESHOLD ?? 75);
const SEARCH_CACHE_TTL_HOURS = Number(process.env.SEARCH_CACHE_TTL_HOURS ?? 6);

export const listService = async (ctx: Context, input: ListQueryInput) => {
  const { prisma } = ctx;
  const { hasVideo, page, search } = input;

  const where = {
    youtubeUrl: hasVideo ? { not: null } : undefined,
    name: search ? { contains: search } : undefined,
  };

  const retults = await prisma.product.findMany({
    where,
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.product.count({ where });

  return {
    products: retults.map((product) => ({
      ...product,
      readyForReview: product.youtubeUrl !== null,
    })),
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
    currentPage: page,
    hasNext: page * PAGE_SIZE < total,
    hasPrev: page > 1,
  };
};

export const searchYoutubeService = async (
  ctx: Context,
  input: SearchYoutubeInput,
) => {
  const { prisma } = ctx;
  const { id } = input;

  const product = await prisma.product.findFirst({
    where: { id },
  });

  if (!product) {
    throw new TRPCError({ code: "NOT_FOUND" });
  }

  if (product.lastCheckedAt) {
    const hoursSinceCheck =
      (Date.now() - product.lastCheckedAt.getTime()) / (1000 * 60 * 60);

    if (hoursSinceCheck < SEARCH_CACHE_TTL_HOURS) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: "This product was checked recently, try again later",
      });
    }
  }

  consumeToken();

  const query = buildSearchQuery(product.name);
  const result = await searchYoutube(query);

  await Promise.all(
    result.map((c) =>
      prisma.videoCandidate.upsert({
        where: { productId_videoId: { productId: id, videoId: c.videoId } },
        update: {
          lastSeenAt: new Date(),
        },
        create: {
          channel: c.channel,
          title: c.title,
          descriptionSnippet: c.description,
          videoId: c.videoId,
          publishedAt: new Date(c.publishedAt),
          rawPayload: c,
          productId: id,
        },
      }),
    ),
  );

  const aiVerified = await aiVerifier(product.name, product.category, result);

  const isMatch = resolveMatch(
    aiVerified.is_match,
    aiVerified.accuracy,
    AI_ACCEPT_THRESHOLD,
  );
  const matchedCandidate = result.find(
    (c) => c.videoId === aiVerified.selected_video_id,
  );

  await prisma.product.update({
    where: { id },
    data:
      isMatch && matchedCandidate
        ? {
            aiVerified: true,
            aiAccuracy: aiVerified.accuracy,
            aiExplanation: aiVerified.reason,
            youtubeUrl: `https://www.youtube.com/watch?v=${matchedCandidate.videoId}`,
            youtubeVideoId: matchedCandidate.videoId,
            youtube_found_at: new Date(),
            lastCheckedAt: new Date(),
          }
        : {
            aiVerified: false,
            aiAccuracy: aiVerified.accuracy,
            aiExplanation: aiVerified.reason,
            lastCheckedAt: new Date(),
          },
  });

  return result;
};

export const getProductService = async (
  ctx: Context,
  input: GetProductInput,
) => {
  const { prisma } = ctx;
  const { id } = input;

  const product = await prisma.product.findFirst({
    where: { id },
    include: {
      candidates: {
        take: 5,
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    throw new TRPCError({ code: "NOT_FOUND" });
  }

  return product;
};

export const accessProductService = async (
  ctx: Context,
  input: AccessProductInput,
) => {
  const { prisma } = ctx;
  const { productId, videoId } = input;

  const product = await prisma.product.findFirst({
    where: { id: productId },
  });

  if (!product) {
    throw new TRPCError({ code: "NOT_FOUND" });
  }

  const candidate = await prisma.videoCandidate.findUnique({
    where: { productId_videoId: { productId, videoId } },
  });

  if (!candidate) {
    throw new TRPCError({ code: "NOT_FOUND" });
  }

  return prisma.product.update({
    where: { id: productId },
    data: {
      youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
      youtubeVideoId: videoId,
      youtube_found_at: new Date(),
    },
  });
};
