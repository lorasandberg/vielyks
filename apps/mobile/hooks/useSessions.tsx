import { dbSessions } from "@/db/schema";
import { DBO } from "@/types/_dbObject";
import Session from "@/types/session";
import { inArray } from "drizzle-orm";
import { useEffect, useState } from "react";
import { db } from "../../../packages/db/database";

export default function useSessions({
  status = [],
}: {
  status?: ("WIP" | "Finished")[];
} = {}) {
  const [data, setData] = useState<Session[]>([]);

  useEffect(() => {
    let query;

    if (status.length > 0) query = db.select().from(dbSessions).where(inArray(dbSessions.status, status));
    else query = db.select().from(dbSessions);

    DBO.parse(Session, query).then((sessions) => setData(sessions));
  }, []);

  return data;
}
