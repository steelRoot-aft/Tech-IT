import { VideoCandidateRaw } from "@/types/data";

const fetchWithTimeout = async (url: string): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
};

export const searchYoutube = async (
  query: string,
  isRetry = false,
): Promise<VideoCandidateRaw[]> => {
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: "5",
    q: query,
    key: process.env.YOUTUBE_API_KEY!,
  });

  const url = `https://www.googleapis.com/youtube/v3/search?${params}`;

  let response: Response;
  try {
    response = await fetchWithTimeout(url);
  } catch (error) {
    if (isRetry) throw error;
    return searchYoutube(query, true);
  }

  if (!response.ok) {
    if (response.status >= 500 && !isRetry) {
      return searchYoutube(query, true);
    }
    throw new Error(`YouTube API error: ${response.status}`);
  }

  const data = await response.json();

  const formatData = data.items.map((item: any) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    channel: item.snippet.channelTitle,
    publishedAt: item.snippet.publishedAt,
    description: item.snippet.description,
  }));

  return formatData;
};
