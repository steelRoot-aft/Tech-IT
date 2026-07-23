import { AiVerdict, AiVerdictSchema } from "@/types/server.validation";
import { aiCall } from "./ai-client";

const parseVerdict = (raw: string): AiVerdict => {
  const data = JSON.parse(raw);
  return AiVerdictSchema.parse(data);
};

export const aiVerifier = async (
  productName: string,
  productCategory: string,
  candidates: {
    videoId: string;
    title: string;
    channel: string;
    description: string;
  }[],
): Promise<AiVerdict> => {
  const prompt = `Product: ${productName} (category: ${productCategory})

Candidates:
${JSON.stringify(candidates, null, 2)}`;

  const response = await aiCall(prompt);

  try {
    return parseVerdict(response);
  } catch {
    const retryResponse = await aiCall(prompt);
    return parseVerdict(retryResponse);
  }
};
