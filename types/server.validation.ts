import z from "zod";

// Validation
export const ListQueryInput = z.object({
  page: z.number().min(1).default(1),
  hasVideo: z.boolean().optional(),
  search: z.string().optional(),
});

export const SearchYoutubeInput = z.object({
  id: z.int(),
});

export const AiVerdictSchema = z.object({
  is_match: z.boolean(),
  selected_video_id: z.string().nullable(),
  accuracy: z.number().min(0).max(100),
  reason: z.string(),
});

export const GetProductInput = z.object({
  id: z.int(),
});

export const AccessProductInput = z.object({
  productId: z.int(),
  videoId: z.string(),
});

// Types
export type ListQueryInput = z.infer<typeof ListQueryInput>;

export type SearchYoutubeInput = z.infer<typeof SearchYoutubeInput>;

export type AiVerdict = z.infer<typeof AiVerdictSchema>;

export type GetProductInput = z.infer<typeof GetProductInput>;

export type AccessProductInput = z.infer<typeof AccessProductInput>;
