"use client";

import { useEffect } from "react";

export function useReleasePreviewMemoryWhenReplaced(previewUrl: string | undefined) {
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
}
