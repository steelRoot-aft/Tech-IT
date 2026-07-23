export const aiCall = async (prompt: string) => {
  const url = "https://deepseek-v31.p.rapidapi.com/";
  const options = {
    method: "POST",
    headers: {
      "x-rapidapi-key": process.env.AI_API_KEY!,
      "x-rapidapi-host": "deepseek-v31.p.rapidapi.com",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "DeepSeek-V3.2",
      temperature: 0,
      messages: [
        {
          role: "system",
          content: `You are a strict verifier that checks whether a YouTube video matches a given product. You receive a product name, category, and a list of candidate videos (videoId, title, channel, description). Your task is to determine whether any candidate is an official trailer or review for THIS EXACT product.

Rules:
1. Compare only by the actual meaning of the video title and description — do not guess or assume.
2. If no candidate clearly matches the product, respond with is_match=false and selected_video_id=null.
3. selected_video_id must be EXACTLY one of the provided videoId values, or null. Never invent an ID that wasn't given to you.
4. accuracy is a number from 0 to 100 reflecting your confidence in the match.
5. Respond with STRICTLY valid JSON only — no markdown formatting (no \`\`\`json), no explanation before or after the JSON, no line breaks inside values.

Response format (exactly these keys, nothing else):
{"is_match": boolean, "selected_video_id": string | null, "accuracy": number, "reason": string}`,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  };

  try {
    const response = await fetch(url, options);
    const result = await response.json();

    if (response.ok) {
      return result.choices[0].message.content;
    } else {
      throw new Error(`AI API error: ${response.status}`);
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};
