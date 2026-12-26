import type { ProcessArtworkRecord } from "./manufacturingData";

export type ProcessArtworkSearchOptions = {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

/**
 * Search Wikimedia Commons for a relevant image under an eligible licence.
 * Resolves to null when there is no relevant, attributed result or when the
 * remote service is unavailable.
 */
export declare function findProcessArtwork(
  processType: string,
  category?: string,
  options?: ProcessArtworkSearchOptions
): Promise<ProcessArtworkRecord | null>;
