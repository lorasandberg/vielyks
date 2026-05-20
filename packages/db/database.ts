import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";
import * as schema from "./schema";

export const DB_NAME = "boardgame_db.db";

const expoDb = SQLite.openDatabaseSync(DB_NAME);

export const db = drizzle(expoDb, { schema });
