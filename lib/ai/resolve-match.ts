export const resolveMatch = (
  isAiMatch: boolean,
  accuracy: number,
  threshold: number,
): boolean => isAiMatch && accuracy >= threshold;
