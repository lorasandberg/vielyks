import { dbPlayers } from "@/db/schema";
import { DBO } from "@/types/_dbObject";
import Player from "@/types/player";
import { useEffect, useState } from "react";
import { db } from "../../../packages/db/database";

// Get all players from DB.
export default function usePlayers(): {
  players: Player[];
  refresh: () => Promise<Player[]>;
} {
  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = async (): Promise<Player[]> => {
    const result = await DBO.parse(Player, db.select().from(dbPlayers));

    setPlayers(result);
    return result;
  };

  return { players: players, refresh: refresh };
}
