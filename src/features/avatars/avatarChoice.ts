import type { AvatarId } from "@/lib/avatars";

export type AvatarChoice =
  { kind: "built-in"; id: AvatarId } | { kind: "upload"; file: File; previewUrl: string };

export function previewUrlOf(choice: AvatarChoice | undefined): string | undefined {
  return choice?.kind === "upload" ? choice.previewUrl : undefined;
}
