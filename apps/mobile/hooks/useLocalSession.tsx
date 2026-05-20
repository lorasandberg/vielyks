import { dbSessions } from "@/db/schema";
import { DBO } from "@/types/_dbObject";
import Category from "@/types/category";
import Player from "@/types/player";
import Session from "@/types/session";
import { eq } from "drizzle-orm";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { db } from "../../../packages/db/database";

export default function useLocalSession() {
  const { session_id } = useLocalSearchParams();
  const [session, setSession] = useState<Session | null>(null);

  const [players, setPlayers] = useState<Player[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [refreshCount, setRefreshCount] = useState<number>(0);

  useEffect(() => {
    const id = parseInt(session_id as string);
    if (Number.isInteger(id)) {
      console.log("Found a valid session ID");
      const process = async () => {
        const newSession: Session = (
          await DBO.parse(
            Session,
            db
              .select()
              .from(dbSessions)
              .where(eq(dbSessions.id, Number(id))),
          )
        )[0];
        await newSession.fetch();
        setSession(newSession);
      };
      process();
    } else console.error(`session_id is not a valid session id. (${id})`);
  }, [session_id]);

  const refresh = () => {
    if (session !== null) {
      setPlayers(session.getPlayers());
      setCategories(session.getCategories());
      setRefreshCount(refreshCount + 1);
    }
  };

  useEffect(refresh, [session]);

  let ret = {
    getSession: () => session as Session,
    players: players,
    categories: categories,
    refreshCount: refreshCount,
    refresh: refresh,
    isSessionReady: session !== null,
  };
  return ret;
}
