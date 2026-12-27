import { useLoggedInUser } from "@/features/profile";

export function useCanInviteFriends() {
  const { state } = useLoggedInUser();
  return state.kind === "loaded" && !state.user.isGuest;
}
