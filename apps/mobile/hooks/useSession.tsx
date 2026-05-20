import Session from "@/types/session";

import { proxy, useSnapshot } from "valtio";

const state = proxy<{ currentSession: Session | null }>({
  currentSession: null,
});

/**
 * Provides components information about the ongoing session, and updates components if session props change.
 * @returns
 */
export default function useSession(): {
  session: Session;
} {
  const snap = useSnapshot(state);

  if (snap.currentSession === null)
    throw Error(
      "Trying to access session while there's none. Use useActiveSessionState for checking if session exists",
    );

  return {
    session: snap.currentSession as Session,
  };
}

/**
 * Use in situations where the session may be null. (Main menu, etc)
 * @returns
 */
export function useSessionCarefully(): {
  session: Session | null;
  hasSession: boolean;
  startGame: (session: Session) => void;
  endGame: () => void;
} {
  const snap = useSnapshot(state);

  const startGame = (session: Session) => {
    state.currentSession = session;
  };

  const endGame = () => {
    state.currentSession = null;
  };

  return {
    session: snap.currentSession as Session,
    hasSession: snap.currentSession !== null,
    startGame: startGame,
    endGame: endGame,
  };
}
