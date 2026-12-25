"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Tracks object URLs created for inline generated clips and free previews,
 * revoking them when replaced or on unmount to prevent browser memory leaks.
 */
export function useObjectUrls() {
  const clipUrlRef = useRef<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const setClipBlob = useCallback((blob: Blob): string => {
    if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    const url = URL.createObjectURL(blob);
    clipUrlRef.current = url;
    return url;
  }, []);

  const setPreviewBlob = useCallback((blob: Blob): string => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(blob);
    previewUrlRef.current = url;
    return url;
  }, []);

  useEffect(() => {
    return () => {
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  return { setClipBlob, setPreviewBlob };
}
