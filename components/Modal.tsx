import { useAccessProduct, useGetProduct } from "@/hooks/product";
import { cn, formatDate } from "@/lib/utils";
import { Button } from "./ui/Button";

export const Modal = ({
  isOpen,
  productId,
  onClose,
}: {
  isOpen: boolean;
  productId: number;
  onClose: () => void;
}) => {
  const { data } = useGetProduct(productId);
  const { mutate, isPending } = useAccessProduct();

  const youtubeWatchUrl = (videoId: string) =>
    `https://www.youtube.com/watch?v=${videoId}`;

  const youtubeThumbnail = (videoId: string) =>
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  return (
    <div
      onClick={onClose}
      className={cn(
        "fixed top-0 left-0 grid h-full w-full grid-cols-[minmax(auto,800px)] items-center justify-center overflow-y-auto bg-gray-900/80 p-4 duration-300",
        isOpen
          ? "pointer-events-auto z-1000 opacity-100"
          : "pointer-events-none -z-1000 opacity-0",
      )}
    >
      <article
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "grid gap-4 rounded-xl bg-gray-600 p-4 duration-300",
          isOpen ? "scale-100 opacity-100" : "scale-50 opacity-0",
        )}
      >
        {/* Title */}
        <section>
          <div className="flex items-start justify-between">
            <h2 className="text-2xl font-bold">{data?.name}</h2>
            <Button label="X" onClick={onClose} />
          </div>
          <div className="flex items-center gap-x-2 text-sm text-gray-400">
            <p>{data?.category}</p>
            <span>|</span>
            <p>Last updated: {formatDate(data?.updatedAt ?? new Date())}</p>
          </div>
        </section>
        {/* Ai verdict */}
        <section className="grid rounded-lg bg-gray-200 p-3">
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <h2 className="font-bold text-gray-900">
              AI verdict: {data?.aiVerified ? "match" : "no match"}
            </h2>
            <span
              className={cn(
                "rounded-md px-3 py-1 text-xs text-black",
                data?.aiVerified ? "bg-green-700/70" : "bg-red-700/70",
              )}
            >
              Accuracy: {data?.aiAccuracy}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-600">{data?.aiExplanation}</p>
        </section>
        {/* Top 5 */}
        <div className="grid gap-y-2">
          <h2 className="font-bold">
            Top 5 candidates from YouTube (stored in DB)
          </h2>
          <ul className="grid gap-y-2">
            {data?.candidates.map((candidate) => (
              <li
                key={candidate.id}
                className="grid grid-cols-[200px_1fr_auto] items-center gap-3 rounded-lg bg-gray-700 p-2"
              >
                <a
                  href={youtubeWatchUrl(candidate.videoId)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={youtubeThumbnail(candidate.videoId)}
                    alt={candidate.title}
                    className="aspect-video w-full rounded-md object-cover"
                  />
                </a>
                <div className="min-w-0">
                  <p className="truncate font-medium">{candidate.title}</p>
                  <p className="text-sm text-gray-400">{candidate.channel}</p>
                </div>
                <Button
                  label="Accept"
                  variant={isPending ? "disabled" : "success"}
                  disabled={isPending}
                  onClick={() => {
                    mutate(
                      {
                        productId: candidate.productId,
                        videoId: candidate.videoId,
                      },
                      { onSuccess: onClose },
                    );
                  }}
                />
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
};
