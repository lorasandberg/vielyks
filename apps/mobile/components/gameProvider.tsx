// import { GameTemplate } from "@/types/gameTemplate";
// import Session from "@/types/session";
// import { createContext, ReactNode, useContext, useState } from "react";

// interface GameContextType {
//   session: Session | null;
//   refreshSession: () => void;
//   startNewSession: (
//     players: (string | number)[],
//     template: GameTemplate | null,
//   ) => Promise<void>;
// }

// const GameContext = createContext<GameContextType | undefined>(undefined);

// export function GameContextProvider({ children }: { children: ReactNode }) {
//   const [session, setSession] = useState<Session | null>(null);

//   const startNewSession = async (
//     players: (string | number)[],
//     template: GameTemplate | null,
//   ) => {
//     // Get categories as names. TODO: Fix and change for cat_ids when there's actually some established templates in DB
//     const categories =
//       template !== null
//         ? template.categories.map((cat) => cat.name)
//         : ["First score field"];

//     // Create a new blank session
//     const session = await Session.createNew(players, categories);
//     setSession(session);
//   };

//   const refreshSession = () => {
//     // Get session info from DB
//     // setSession(result)
//   };

//   return (
//     <GameContext.Provider value={{ session, refreshSession, startNewSession }}>
//       {children}
//     </GameContext.Provider>
//   );
// }

// export function useGameContext() {
//   const context = useContext(GameContext);
//   if (!context)
//     throw new Error("useGameContext must be used within GameContextProvider");
//   return context;
// }
