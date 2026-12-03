export type PictureLoading = "loading" | "loaded" | "broken";

export function loadingAfterLoad(loading: PictureLoading, naturalWidth: number): PictureLoading {
  if (loading === "broken") return "broken";
  const hasPixels = naturalWidth > 0;
  return hasPixels ? "loaded" : "broken";
}
