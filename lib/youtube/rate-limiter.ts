const RATE_LIMIT_PER_MIN = Number(process.env.YOUTUBE_RATE_LIMIT_PER_MIN ?? 10);
const REFILL_INTERVAL_MS = 60_000;

let tokens = RATE_LIMIT_PER_MIN;
let lastRefill = Date.now();

export const consumeToken = () => {
  const now = Date.now();
  const elapsedMs = now - lastRefill;
  const tokensToAdd = (elapsedMs / REFILL_INTERVAL_MS) * RATE_LIMIT_PER_MIN;

  tokens = Math.min(RATE_LIMIT_PER_MIN, tokens + tokensToAdd);
  lastRefill = now;

  if (tokens < 1) {
    throw new Error("YouTube rate limit exceeded, try again in a moment");
  }

  tokens -= 1;
};
