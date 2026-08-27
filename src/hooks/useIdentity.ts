import { useAuthContext } from "@/context/AuthContext";

// "Identity" is which friend THIS browser belongs to — remembered locally,
// separate from the shared app password. Everyone can view any dashboard,
// but editing is only allowed when `isOwner(userId)` is true. Backed by
// AuthContext so every component shares the same identity state.
export function useIdentity() {
  const { identity, setIdentity, isOwner } = useAuthContext();
  return { identity, setIdentity, isOwner };
}
